import { describe, expect, it } from "vitest";
import { approveVersion, canAnswerLatestVersion, createChangeDraft, renderVersionExport } from "./versions";
import type { BriefVersion } from "./contract";

const v1: BriefVersion = {
  id: "v1", briefId: "brief-1", versionNumber: 1, status: "approved",
  snapshot: { confirmedScope: ["Bakery menu and pickup ordering"], notIncluded: ["Online payment checkout"], openDecisions: ["Delivery zone"], responsibilities: ["Client provides menu photos"], doneLooksLike: ["A customer can submit a pickup order"] },
  questions: [], createdAt: "2027-01-01T00:00:00.000Z", approvedAt: "2027-01-01T00:00:00.000Z", approvedBy: "Ananya",
};

describe("saved scope versions", () => {
  it("creates a payment v2 draft with a readable addition and a manual time/cost note", () => {
    const result = createChangeDraft({ briefId: "brief-1", versionId: "v2", nextVersionNumber: 2, previous: v1, requestedChanges: ["Online payment checkout"], timeCostNote: "Payment provider setup and checkout testing." });
    expect(result.version.status).toBe("pending");
    expect(result.additions).toEqual(["Online payment checkout"]);
    expect(result.version.snapshot.confirmedScope).toContain("Online payment checkout");
    expect(result.version.timeCostNote).toContain("testing");
  });

  it("does not mutate approved v1 when creating or approving v2", () => {
    const result = createChangeDraft({ briefId: "brief-1", versionId: "v2", nextVersionNumber: 2, previous: v1, requestedChanges: ["Online payment checkout"] });
    const approved = approveVersion(result.version, "Ananya", "2027-01-02T00:00:00.000Z");
    expect(v1.snapshot.confirmedScope).toEqual(["Bakery menu and pickup ordering"]);
    expect(v1.status).toBe("approved");
    expect(approved.status).toBe("approved");
    expect(() => approveVersion(approved, "Ananya")).toThrow("Approved versions are immutable");
  });

  it("keeps the pending v2 snapshot when approving it", () => {
    const draft = createChangeDraft({ briefId: "brief-1", versionId: "v2", nextVersionNumber: 2, previous: v1, requestedChanges: ["Online payment checkout"], removeItems: ["pickup ordering"], timeCostNote: "Payment setup" }).version;
    const approved = approveVersion(draft, "Ananya", "2027-01-02T00:00:00.000Z");
    expect(approved.snapshot).toEqual(draft.snapshot);
    expect(approved.snapshot.confirmedScope).toEqual(["Online payment checkout"]);
    expect(approved.snapshot.notIncluded).toContain("Bakery menu and pickup ordering");
    expect(approved.diffNote).toBe(draft.diffNote);
  });

  it("allows answers on a pending v2 after v1 was approved", () => {
    const draft = createChangeDraft({ briefId: "brief-1", versionId: "v2", nextVersionNumber: 2, previous: v1, requestedChanges: ["Online payment checkout"] }).version;
    expect(canAnswerLatestVersion([v1, draft])).toBe(true);
    expect(canAnswerLatestVersion([v1, approveVersion(draft, "Ananya")])).toBe(false);
  });

  it("returns additions and removals without editing the prior snapshot", () => {
    const result = createChangeDraft({ briefId: "brief-1", versionId: "v2", nextVersionNumber: 2, previous: v1, requestedChanges: ["Online payment checkout"], removeItems: ["pickup ordering"] });
    expect(result.removals).toEqual(["Bakery menu and pickup ordering"]);
    expect(result.version.snapshot.confirmedScope).toEqual(["Online payment checkout"]);
    expect(v1.snapshot.confirmedScope).toEqual(["Bakery menu and pickup ordering"]);
  });

  it("exports all five sections from the chosen version", () => {
    const markdown = renderVersionExport("Crumb & Hearth", v1, "markdown");
    for (const title of ["Confirmed Scope", "Not Included in v1", "Open Decisions", "Who Provides What", "What Done Looks Like"]) expect(markdown).toContain(title);
    expect(markdown).toContain("Client provides menu photos");
    expect(renderVersionExport("Crumb & Hearth", v1, "whatsapp")).toContain("• Bakery menu and pickup ordering");
  });
});
