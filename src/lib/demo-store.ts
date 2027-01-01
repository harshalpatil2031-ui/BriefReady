import {
  BuilderReviewPayloadSchema,
  ClientApprovalPayloadSchema,
  CreateBriefResponseSchema,
  EFFORT_LABEL_TEXT,
  ScopeVersionSnapshotSchema,
  type BuilderReviewPayload,
  type ClientApprovalPayload,
  type CreateBriefResponse,
  type ReviewQuestion,
  type ScopeVersionSnapshot,
  type SharedAssumption,
} from "./contract";
import { rememberBrief, updateBriefHistory, type HistoryEntry } from "./brief-history";

const ACTIVE_BRIEF_KEY = "briefready.activeBrief.v1";
const REVIEW_PAYLOAD_KEY = "briefready.reviewPayload.v1";
const CLIENT_APPROVAL_KEY = "briefready.clientApproval.v1";
const V2_DRAFT_KEY = "briefready.v2Draft.v1";

export const DEFAULT_SHARED_ASSUMPTIONS: SharedAssumption[] = [
  {
    id: "sa-content",
    topic: "Content & photos",
    detail: "Who supplies final menu text, high-resolution photos, and logo files before build starts.",
    acknowledged: true,
  },
  {
    id: "sa-domain",
    topic: "Domain & hosting",
    detail: "Who purchases the custom domain and owns the hosting account after launch.",
    acknowledged: true,
  },
  {
    id: "sa-delivery",
    topic: "Delivery & handoff",
    detail: "Whether v1 includes shop pickup only or local delivery zones and fees.",
    acknowledged: true,
  },
  {
    id: "sa-payment",
    topic: "Payment method",
    detail: "Whether customers pay at pickup or through an online gateway such as Razorpay.",
    acknowledged: true,
  },
];

/**
 * Derives plain-language "Not Included in v1" items from unselected options
 * on questions where a preselected option has been chosen.
 */
export function deriveExcludedInV1(questions: ReviewQuestion[]): string[] {
  const excluded: string[] = [];
  for (const question of questions) {
    const hasPreselected = question.options.some((opt) => opt.preselected);
    if (!hasPreselected) continue;
    for (const opt of question.options) {
      if (!opt.preselected) {
        excluded.push(`${opt.label} (from: ${question.prompt})`);
      }
    }
  }
  return excluded;
}

export function saveActiveBrief(brief: CreateBriefResponse): void {
  if (typeof window === "undefined") return;
  rememberBrief(brief);
  try {
    window.localStorage.setItem(ACTIVE_BRIEF_KEY, JSON.stringify(brief));
  } catch {
    // Ignore storage quota or private browsing errors in demo mode
  }
}

export function loadStoredBrief(): CreateBriefResponse | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_BRIEF_KEY);
    if (!raw) return null;
    const parsed = CreateBriefResponseSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function restoreHistoryEntry(entry: HistoryEntry): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(REVIEW_PAYLOAD_KEY);
    window.localStorage.removeItem(CLIENT_APPROVAL_KEY);
    window.localStorage.removeItem(V2_DRAFT_KEY);
  } catch {
    return;
  }
  saveActiveBrief(entry.brief);
  if (entry.review) saveReviewPayload(entry.review);
  if (entry.approval) saveClientApproval(entry.approval);
  if (entry.v2) saveV2Draft(entry.v2);
}

export function saveReviewPayload(payload: BuilderReviewPayload): void {
  updateBriefHistory(payload.briefId, { review: payload });
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(REVIEW_PAYLOAD_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private browsing errors in demo mode
  }
}

export function loadReviewPayload(briefId: string): BuilderReviewPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(REVIEW_PAYLOAD_KEY);
    if (!raw) return null;
    const parsed = BuilderReviewPayloadSchema.safeParse(JSON.parse(raw));
    if (!parsed.success || parsed.data.briefId !== briefId) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

export function saveClientApproval(approval: ClientApprovalPayload): void {
  updateBriefHistory(approval.briefId, { approval });
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CLIENT_APPROVAL_KEY, JSON.stringify(approval));
  } catch {
    // Ignore storage quota or private browsing errors in demo mode
  }
}

export function loadClientApproval(briefId: string): ClientApprovalPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CLIENT_APPROVAL_KEY);
    if (!raw) return null;
    const parsed = ClientApprovalPayloadSchema.safeParse(JSON.parse(raw));
    if (!parsed.success || parsed.data.briefId !== briefId) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

export function formatNumberedQuestionsForChat(
  projectTitle: string,
  questions: ReviewQuestion[]
): string {
  const header = `Quick scope check for ${projectTitle}:`;
  const lines = questions.map((q, index) => {
    const options = q.options
      .map((opt) => `${opt.label} (${EFFORT_LABEL_TEXT[opt.effortLabel]})`)
      .join(" / ");
    return `${index + 1}. ${q.prompt}\n   Options: ${options} (or reply "Decide later")`;
  });
  return [header, "", ...lines].join("\n");
}

/**
 * Builds the read-only v1 ScopeVersionSnapshot from saved brief, review, and client approval.
 */
export function buildV1Snapshot(
  brief: CreateBriefResponse,
  review: BuilderReviewPayload | null,
  approval: ClientApprovalPayload | null
): ScopeVersionSnapshot {
  const questions = review?.questions ?? brief.questions;
  const confirmedScope: ScopeVersionSnapshot["confirmedScope"] = [];
  const notIncluded: string[] = [];
  const openDecisions: string[] = [];

  // Confirmed items from original brief evidence
  for (const ev of brief.evidence) {
    if (ev.status === "confirmed") {
      confirmedScope.push({
        id: `ev-${ev.id}`,
        text: `${ev.topic}: ${ev.summary}`,
        quote: ev.exactQuote,
      });
    }
  }

  // Choices and open decisions from questions + client answers
  for (const q of questions) {
    const ans = approval?.answers.find((a) => a.questionId === q.id);
    if (ans?.decideLater) {
      openDecisions.push(q.prompt);
      if (ans.meaningCheckFlagged && ans.meaningCheckNote) {
        openDecisions.push(`Client clarification on "${q.prompt}": ${ans.meaningCheckNote}`);
      }
      continue;
    }

    const chosenOpt = ans?.selectedOptionId
      ? q.options.find((o) => o.id === ans.selectedOptionId)
      : undefined;

    if (chosenOpt) {
      confirmedScope.push({
        id: `q-${q.id}`,
        text: `${chosenOpt.label} (${EFFORT_LABEL_TEXT[chosenOpt.effortLabel]})`,
        quote: q.relatedQuote,
      });
      for (const opt of q.options) {
        if (opt.id !== chosenOpt.id) {
          notIncluded.push(`${opt.label}`);
        }
      }
    }

    if (ans?.meaningCheckFlagged && ans.meaningCheckNote) {
      openDecisions.push(`Meaning check — "${q.prompt}": ${ans.meaningCheckNote}`);
    }
  }

  return {
    version: 1,
    status: "approved",
    createdAt: approval?.approvedAt ?? brief.createdAt,
    approvedBy: approval?.clientName,
    confirmedScope,
    notIncluded:
      notIncluded.length > 0
        ? Array.from(new Set(notIncluded))
        : [],
    openDecisions:
      openDecisions.length > 0
        ? openDecisions
        : [],
    whoProvidesWhat: confirmedScope
      .filter((item) => /\b(provides?|supplies|responsible|owns|handles)\b/i.test(item.text) && /\b(client|builder|team)\b/i.test(item.text))
      .map((item) => ({ ...item, id: `owner-${item.id}`, owner: /\bclient\b/i.test(item.text) ? "Client" : "Builder" })),
    whatDoneLooksLike: confirmedScope.map((item) => `Verify the delivered work matches: ${item.text}`),
  };
}

export function createProposedV2(
  v1: ScopeVersionSnapshot,
  changeSummary: string,
  effortNote: string
): ScopeVersionSnapshot {
  const cleanChange = changeSummary.trim();
  const cleanNote = effortNote.trim();
  const lower = cleanChange.toLowerCase();
  const isPaymentChange =
    lower.includes("payment") || lower.includes("razorpay") || lower.includes("upi");

  const nextConfirmed = [
    ...v1.confirmedScope,
    {
      id: `v2-change-${Date.now()}`,
      text: cleanChange,
    },
  ];

  const nextNotIncluded = isPaymentChange
    ? v1.notIncluded.filter(
        (item) =>
          !item.toLowerCase().includes("online payment") &&
          !item.toLowerCase().includes("online card") &&
          !item.toLowerCase().includes("checkout")
      )
    : v1.notIncluded;

  const nextOwners = isPaymentChange
    ? [
        ...v1.whoProvidesWhat,
        {
          id: "wpw-v2-payment",
          owner: "Client",
          text: "Merchant account KYC & API credentials for online payments",
        },
      ]
    : v1.whoProvidesWhat;

  return {
    ...v1,
    version: 2,
    status: "pending_change",
    createdAt: new Date().toISOString(),
    approvedBy: undefined,
    changeSummary: cleanChange,
    effortNote: cleanNote || "Builder to confirm timeline/cost note before v2 approval.",
    confirmedScope: nextConfirmed,
    notIncluded: nextNotIncluded,
    whoProvidesWhat: nextOwners,
    whatDoneLooksLike: [
      ...v1.whatDoneLooksLike,
      isPaymentChange
        ? "Test payment succeeds end-to-end and generates a clear confirmation receipt."
        : `Change verified against v2 request: ${cleanChange}`,
    ],
  };
}

export function saveV2Draft(snapshot: ScopeVersionSnapshot): void {
  const active = loadStoredBrief();
  if (!active || typeof window === "undefined") return;
  updateBriefHistory(active.briefId, { v2: snapshot });
  try {
    window.localStorage.setItem(V2_DRAFT_KEY, JSON.stringify({ briefId: active.briefId, snapshot }));
  } catch {
    // Ignore storage errors in demo mode
  }
}

export function loadV2Draft(briefId: string): ScopeVersionSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(V2_DRAFT_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw);
    if (stored?.briefId !== briefId) return null;
    const parsed = ScopeVersionSnapshotSchema.safeParse(stored.snapshot);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function clearV2Draft(): void {
  const active = loadStoredBrief();
  if (active) updateBriefHistory(active.briefId, { v2: undefined });
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(V2_DRAFT_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function formatVersionMarkdown(
  projectTitle: string,
  snapshot: ScopeVersionSnapshot
): string {
  const statusLabel =
    snapshot.status === "approved"
      ? `Approved (read-only) by ${snapshot.approvedBy ?? "Client"}`
      : "Pending client approval (draft change)";

  const lines: string[] = [
    `# ${projectTitle} — Scope v${snapshot.version}`,
    "",
    `**Status:** ${statusLabel}`,
  ];

  if (snapshot.changeSummary) {
    lines.push(`**Change request:** ${snapshot.changeSummary}`);
  }
  if (snapshot.effortNote) {
    lines.push(`**Builder time/cost note:** ${snapshot.effortNote}`);
  }

  lines.push("", "## Confirmed Scope");
  for (const item of snapshot.confirmedScope) {
    lines.push(`- ${item.text}${item.quote ? `\n  > “${item.quote}”` : ""}`);
  }

  lines.push("", "## Not Included in v1");
  for (const item of snapshot.notIncluded) {
    lines.push(`- ${item}`);
  }

  lines.push("", "## Open Decisions");
  for (const item of snapshot.openDecisions) {
    lines.push(`- ${item}`);
  }

  lines.push("", "## Who Provides What");
  for (const item of snapshot.whoProvidesWhat) {
    lines.push(`- **${item.owner ?? "Team"}:** ${item.text}`);
  }

  lines.push("", "## What Done Looks Like");
  for (const item of snapshot.whatDoneLooksLike) {
    lines.push(`- ${item}`);
  }

  lines.push(
    "",
    "---",
    "_Note: Typed approval records the shared scope and is not a legal e-signature._"
  );

  return lines.join("\n");
}

export function formatVersionWhatsApp(
  projectTitle: string,
  snapshot: ScopeVersionSnapshot
): string {
  const status =
    snapshot.status === "approved"
      ? `Approved by ${snapshot.approvedBy ?? "Client"}`
      : "Pending approval";

  const sections = [
    `*${projectTitle} — Scope v${snapshot.version}* (${status})`,
    snapshot.effortNote ? `Note: ${snapshot.effortNote}` : "",
    "",
    "*Confirmed Scope:*",
    ...snapshot.confirmedScope.map((item) => `• ${item.text}`),
    "",
    "*Not Included:*",
    ...snapshot.notIncluded.map((item) => `• ${item}`),
    "",
    "*Open Decisions:*",
    ...snapshot.openDecisions.map((item) => `• ${item}`),
    "",
    "*Who Provides What:*",
    ...snapshot.whoProvidesWhat.map((item) => `• ${item.owner ?? "Team"}: ${item.text}`),
    "",
    "*What Done Looks Like:*",
    ...snapshot.whatDoneLooksLike.map((item) => `• ${item}`),
  ];

  return sections.filter((line, idx, arr) => line !== "" || arr[idx - 1] !== "").join("\n");
}
