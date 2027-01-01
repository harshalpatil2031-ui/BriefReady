import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { randomBytes } from "node:crypto";
import { BAKERY_FIXTURE } from "../../../../fixtures";
import type { BriefRecord } from "@/lib/contract";

// In-memory store mock isolating API integration tests from Supabase.
const db = new Map<string, BriefRecord>();
const clone = <T,>(value: T): T => structuredClone(value);

vi.mock("@/lib/store", () => ({
  createBrief: async (record: Omit<BriefRecord, "id" | "builderToken" | "clientToken">) => {
    const id = randomBytes(16).toString("hex");
    const full: BriefRecord = {
      ...clone(record),
      id,
      builderToken: randomBytes(16).toString("base64url"),
      clientToken: randomBytes(16).toString("base64url"),
    };
    db.set(id, clone(full));
    return clone(full);
  },
  getBrief: async (id: string) => {
    const found = db.get(id);
    return found ? clone(found) : null;
  },
  canAccess: (record: BriefRecord, token: string | null | undefined, role: "builder" | "client") =>
    Boolean(token && (role === "builder" ? token === record.builderToken : token === record.clientToken)),
  updateBrief: async (record: BriefRecord) => {
    db.set(record.id, clone(record));
  },
  saveBuilderChoices: async (id: string, selectedOptionIds: string[]) => {
    const existing = db.get(id);
    if (existing) {
      existing.selectedOptionIds = [...selectedOptionIds];
      db.set(id, existing);
    }
  },
  replaceAnswers: async (record: BriefRecord) => {
    const existing = db.get(record.id);
    if (existing) {
      existing.answers = clone(record.answers);
      db.set(record.id, existing);
    }
  },
  insertVersion: async (record: BriefRecord, version: BriefRecord["versions"][number]) => {
    const existing = db.get(record.id);
    if (existing) {
      existing.versions.push(clone(version));
      db.set(record.id, existing);
    }
    record.versions.push(clone(version));
  },
  replaceVersion: async (record: BriefRecord, version: BriefRecord["versions"][number]) => {
    const existing = db.get(record.id);
    if (existing) {
      const idx = existing.versions.findIndex((v) => v.id === version.id);
      if (idx >= 0) existing.versions[idx] = clone(version);
      db.set(record.id, existing);
    }
  },
  deleteBrief: async (id: string) => {
    db.delete(id);
  },
}));

import { POST as createBriefRoute } from "./route";
import { GET as getBriefRoute, DELETE as deleteBriefRoute } from "./[id]/route";
import { PUT as saveReviewRoute } from "./[id]/review/route";
import { POST as shareRoute } from "./[id]/share/route";
import { PUT as saveAnswersRoute } from "./[id]/answers/route";
import { POST as approveRoute } from "./[id]/approve/route";
import { GET as listVersionsRoute, POST as createVersionRoute } from "./[id]/versions/route";
import { GET as exportVersionRoute } from "./[id]/versions/[versionId]/export/route";

function jsonReq(url: string, method: string, body?: unknown, token?: string) {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (token) headers["x-brief-token"] = token;
  return new NextRequest(url, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

describe("BriefReady API integration flow", () => {
  beforeEach(() => {
    db.clear();
    delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  });

  it("rejects invalid create requests with 400", async () => {
    const res = await createBriefRoute(
      jsonReq("http://localhost:3000/api/briefs", "POST", {
        rawText: "",
        inputMode: "chat",
        aiNoticeAccepted: false,
      })
    );
    expect(res.status).toBe(400);
  });

  it("runs the full bakery lifecycle: create -> review -> share -> answer -> approve v1 -> v2 change -> export -> delete", async () => {
    // 1. Create brief in deterministic demo mode
    const createRes = await createBriefRoute(
      jsonReq("http://localhost:3000/api/briefs", "POST", {
        projectTitle: BAKERY_FIXTURE.title,
        rawText: BAKERY_FIXTURE.rawInput,
        inputMode: BAKERY_FIXTURE.format,
        aiNoticeAccepted: true,
        useDemoMode: true,
      })
    );
    expect(createRes.status).toBe(200);
    const created = await createRes.json();
    const { briefId, builderToken, clientToken } = created;
    expect(created.mode).toBe("demo");
    expect(created.questions.length).toBeGreaterThan(0);
    expect(created.questions.length).toBeLessThanOrEqual(7);
    expect(builderToken).toBeTruthy();
    expect(clientToken).toBeTruthy();

    // 2. Access control: wrong token returns 403
    const forbidden = await getBriefRoute(
      jsonReq(`http://localhost:3000/api/briefs/${briefId}?role=builder`, "GET", undefined, "bad-token"),
      { params: Promise.resolve({ id: briefId }) }
    );
    expect(forbidden.status).toBe(403);

    // 3. Builder review saves edits AND downgrades forged confirmed evidence
    const forgedEvidence = [
      ...created.evidence,
      {
        id: "forged-1",
        topic: "Razorpay checkout",
        summary: "Client definitely approved Razorpay",
        status: "confirmed",
        exactQuote: "I can add a full online checkout with Razorpay and delivery tracking too.",
        sourceMessageId: "m3",
      },
    ];
    const selectedOptionIds = [created.questions[0].options[0].id];
    const reviewRes = await saveReviewRoute(
      jsonReq(
        `http://localhost:3000/api/briefs/${briefId}/review`,
        "PUT",
        {
          questions: created.questions,
          evidence: forgedEvidence,
          plans: created.plans,
          selectedOptionIds,
        },
        builderToken
      ),
      { params: Promise.resolve({ id: briefId }) }
    );
    expect(reviewRes.status).toBe(200);
    const reviewed = await reviewRes.json();
    expect(reviewed.saved).toBe(true);
    const checkedForged = reviewed.evidence.find((e: { id: string }) => e.id === "forged-1");
    expect(checkedForged.status).toBe("unclear");

    // 4. Share links
    const shareRes = await shareRoute(
      jsonReq(`http://localhost:3000/api/briefs/${briefId}/share`, "POST", {}, builderToken),
      { params: Promise.resolve({ id: briefId }) }
    );
    expect(shareRes.status).toBe(200);
    const share = await shareRes.json();
    expect(share.builderUrl).toContain(`/review?id=${briefId}`);
    expect(share.clientUrl).toContain(`/c/${encodeURIComponent(clientToken)}?id=${briefId}`);

    // 5. Client answers: invalid questionId returns 400
    const badAnswerRes = await saveAnswersRoute(
      jsonReq(
        `http://localhost:3000/api/briefs/${briefId}/answers`,
        "PUT",
        { answers: [{ questionId: "nonexistent", decideLater: true }] },
        clientToken
      ),
      { params: Promise.resolve({ id: briefId }) }
    );
    expect(badAnswerRes.status).toBe(400);

    // 6. Client answers with one choice, one decideLater, and one meaningCorrection
    const q0 = created.questions[0];
    const q1 = created.questions[1];
    const answerRes = await saveAnswersRoute(
      jsonReq(
        `http://localhost:3000/api/briefs/${briefId}/answers`,
        "PUT",
        {
          answers: [
            { questionId: q0.id, selectedOptionId: q0.options[0].id, decideLater: false },
            ...(q1
              ? [
                  {
                    questionId: q1.id,
                    decideLater: true,
                    meaningCorrection: "That's not what I meant — pickup only for v1.",
                  },
                ]
              : []),
          ],
        },
        clientToken
      ),
      { params: Promise.resolve({ id: briefId }) }
    );
    expect(answerRes.status).toBe(200);

    // 7. Client approves v1
    const approveV1Res = await approveRoute(
      jsonReq(
        `http://localhost:3000/api/briefs/${briefId}/approve`,
        "POST",
        { typedName: "Ananya", explicitApproval: true },
        clientToken
      ),
      { params: Promise.resolve({ id: briefId }) }
    );
    expect(approveV1Res.status).toBe(200);
    const { version: v1 } = await approveV1Res.json();
    expect(v1.versionNumber).toBe(1);
    expect(v1.status).toBe("approved");
    expect(v1.approvedBy).toBe("Ananya");
    if (q1) expect(v1.snapshot.openDecisions).toContain(q1.prompt);
    expect(v1.snapshot.notIncluded).toContain(q0.options[1].label);

    // 8. Approved v1 is immutable: review, answers, and re-approve all return 409
    const lockedReview = await saveReviewRoute(
      jsonReq(
        `http://localhost:3000/api/briefs/${briefId}/review`,
        "PUT",
        { questions: created.questions, evidence: reviewed.evidence, plans: created.plans, selectedOptionIds },
        builderToken
      ),
      { params: Promise.resolve({ id: briefId }) }
    );
    expect(lockedReview.status).toBe(409);

    const lockedAnswers = await saveAnswersRoute(
      jsonReq(
        `http://localhost:3000/api/briefs/${briefId}/answers`,
        "PUT",
        { answers: [{ questionId: q0.id, selectedOptionId: q0.options[0].id }] },
        clientToken
      ),
      { params: Promise.resolve({ id: briefId }) }
    );
    expect(lockedAnswers.status).toBe(409);

    const doubleApprove = await approveRoute(
      jsonReq(
        `http://localhost:3000/api/briefs/${briefId}/approve`,
        "POST",
        { typedName: "Ananya", explicitApproval: true },
        clientToken
      ),
      { params: Promise.resolve({ id: briefId }) }
    );
    expect(doubleApprove.status).toBe(409);

    // 9. Create v2 change request (online payment) while keeping v1 immutable
    const createV2Res = await createVersionRoute(
      jsonReq(
        `http://localhost:3000/api/briefs/${briefId}/versions`,
        "POST",
        {
          requestedChanges: ["Online UPI/card payment checkout"],
          removeItems: [],
          timeCostNote: "Adds gateway setup, webhooks, and refund testing.",
        },
        builderToken
      ),
      { params: Promise.resolve({ id: briefId }) }
    );
    expect(createV2Res.status).toBe(200);
    const { version: v2Draft, additions } = await createV2Res.json();
    expect(v2Draft.versionNumber).toBe(2);
    expect(v2Draft.status).toBe("pending");
    expect(additions).toEqual(["Online UPI/card payment checkout"]);
    expect(v2Draft.timeCostNote).toContain("gateway setup");

    // Verify v1 is still untouched and approved
    const versionsRes = await listVersionsRoute(
      jsonReq(`http://localhost:3000/api/briefs/${briefId}/versions`, "GET", undefined, builderToken),
      { params: Promise.resolve({ id: briefId }) }
    );
    const { versions } = await versionsRes.json();
    expect(versions).toHaveLength(2);
    expect(versions[0].status).toBe("approved");
    expect(versions[0].snapshot.confirmedScope).not.toContain("Online UPI/card payment checkout");

    // 10. Export v1 (markdown + whatsapp) and v2 (markdown) and verify all 5 sections
    const mdV1Res = await exportVersionRoute(
      jsonReq(`http://localhost:3000/api/briefs/${briefId}/versions/${v1.id}/export?format=markdown`, "GET", undefined, clientToken),
      { params: Promise.resolve({ id: briefId, versionId: v1.id }) }
    );
    expect(mdV1Res.status).toBe(200);
    const mdV1 = await mdV1Res.text();
    for (const heading of ["Confirmed Scope", "Not Included in v1", "Open Decisions", "Who Provides What", "What Done Looks Like"]) {
      expect(mdV1).toContain(heading);
    }
    expect(mdV1).not.toContain("Online UPI/card payment checkout");

    const waV1Res = await exportVersionRoute(
      jsonReq(`http://localhost:3000/api/briefs/${briefId}/versions/${v1.id}/export?format=whatsapp`, "GET", undefined, clientToken),
      { params: Promise.resolve({ id: briefId, versionId: v1.id }) }
    );
    const waV1 = await waV1Res.text();
    expect(waV1).toContain("* Confirmed Scope");

    const mdV2Res = await exportVersionRoute(
      jsonReq(`http://localhost:3000/api/briefs/${briefId}/versions/${v2Draft.id}/export?format=markdown`, "GET", undefined, builderToken),
      { params: Promise.resolve({ id: briefId, versionId: v2Draft.id }) }
    );
    const mdV2 = await mdV2Res.text();
    for (const heading of ["Confirmed Scope", "Not Included in v2", "Open Decisions", "Who Provides What", "What Done Looks Like"]) {
      expect(mdV2).toContain(heading);
    }
    expect(mdV2).toContain("Online UPI/card payment checkout");

    // 11. Delete brief and verify neither builder nor client can access it afterward
    const deleteRes = await deleteBriefRoute(
      jsonReq(`http://localhost:3000/api/briefs/${briefId}`, "DELETE", undefined, builderToken),
      { params: Promise.resolve({ id: briefId }) }
    );
    expect(deleteRes.status).toBe(200);
    expect(await deleteRes.json()).toEqual({ deleted: true });

    const afterDeleteBuilder = await getBriefRoute(
      jsonReq(`http://localhost:3000/api/briefs/${briefId}?role=builder`, "GET", undefined, builderToken),
      { params: Promise.resolve({ id: briefId }) }
    );
    expect(afterDeleteBuilder.status).toBe(404);

    const afterDeleteClient = await getBriefRoute(
      jsonReq(`http://localhost:3000/api/briefs/${briefId}?role=client`, "GET", undefined, clientToken),
      { params: Promise.resolve({ id: briefId }) }
    );
    expect(afterDeleteClient.status).toBe(404);
  });
});
