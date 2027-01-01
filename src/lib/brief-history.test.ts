import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadBriefHistory, rememberBrief, updateBriefHistory } from "./brief-history";
import { loadStoredBrief, loadV2Draft, restoreHistoryEntry, saveActiveBrief, saveReviewPayload, saveV2Draft } from "./demo-store";
import { SAMPLE_BAKERY_PREVIEW } from "./sample-bakery";

describe("brief history", () => {
  beforeEach(() => {
    const storage = new Map<string, string>();
    vi.stubGlobal("window", { localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    } });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("starts empty and keeps separate briefs with their review snapshots", () => {
    expect(loadBriefHistory()).toEqual([]);
    expect(loadStoredBrief()).toBeNull();
    const first = { ...SAMPLE_BAKERY_PREVIEW, briefId: "first" };
    const second = { ...SAMPLE_BAKERY_PREVIEW, briefId: "second" };
    saveActiveBrief(first);
    const review = { briefId: "first", projectTitle: first.projectTitle, mode: "demo" as const,
      questions: first.questions, sharedAssumptions: [], excludedInV1: [], reviewedAt: new Date().toISOString() };
    saveReviewPayload(review);
    saveActiveBrief(second);
    expect(loadBriefHistory()).toHaveLength(2);
    const entry = loadBriefHistory().find((item) => item.brief.briefId === "first");
    expect(entry?.review).toEqual(review);
    restoreHistoryEntry(entry!);
    expect(loadStoredBrief()?.briefId).toBe("first");
  });

  it("preserves existing session details when refreshing a brief", () => {
    rememberBrief({ ...SAMPLE_BAKERY_PREVIEW, builderToken: "example-token" });
    rememberBrief(SAMPLE_BAKERY_PREVIEW);
    updateBriefHistory(SAMPLE_BAKERY_PREVIEW.briefId, { v2: undefined });
    expect(loadBriefHistory()).toHaveLength(1);
    expect(loadBriefHistory()[0].brief.builderToken).toBe("example-token");
  });

  it("never loads a version draft belonging to another brief", () => {
    saveActiveBrief({ ...SAMPLE_BAKERY_PREVIEW, briefId: "first" });
    const draft = { version: 2, status: "pending_change" as const, createdAt: new Date().toISOString(),
      confirmedScope: [], notIncluded: [], openDecisions: [], whoProvidesWhat: [], whatDoneLooksLike: [] };
    saveV2Draft(draft);
    saveActiveBrief({ ...SAMPLE_BAKERY_PREVIEW, briefId: "second" });
    expect(loadV2Draft("second")).toBeNull();
    expect(loadV2Draft("first")).toEqual(draft);
  });
});
