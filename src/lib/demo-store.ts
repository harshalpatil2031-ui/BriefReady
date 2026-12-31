import {
  BuilderReviewPayloadSchema,
  CreateBriefResponseSchema,
  type BuilderReviewPayload,
  type CreateBriefResponse,
  type ReviewQuestion,
  type SharedAssumption,
} from "./contract";
import { SAMPLE_BAKERY_PREVIEW } from "./sample-bakery";

const ACTIVE_BRIEF_KEY = "briefready.activeBrief.v1";
const REVIEW_PAYLOAD_KEY = "briefready.reviewPayload.v1";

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
  try {
    window.localStorage.setItem(ACTIVE_BRIEF_KEY, JSON.stringify(brief));
  } catch {
    // Ignore storage quota or private browsing errors in demo mode
  }
}

export function loadActiveBrief(): CreateBriefResponse {
  if (typeof window === "undefined") return SAMPLE_BAKERY_PREVIEW;
  try {
    const raw = window.localStorage.getItem(ACTIVE_BRIEF_KEY);
    if (!raw) return SAMPLE_BAKERY_PREVIEW;
    const parsed = CreateBriefResponseSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : SAMPLE_BAKERY_PREVIEW;
  } catch {
    return SAMPLE_BAKERY_PREVIEW;
  }
}

export function saveReviewPayload(payload: BuilderReviewPayload): void {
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
