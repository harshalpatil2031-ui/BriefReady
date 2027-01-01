import { describe, expect, it } from "vitest";
import { createLocalPreview } from "./local-preview";
import { getBriefAssumptions } from "./brief-view";
import { buildV1Snapshot } from "./demo-store";

describe("brief-specific views", () => {
  it("uses the current request in local previews and assumptions", () => {
    const booking = createLocalPreview("We need a booking app for physiotherapy sessions with appointment reminders.", "paragraph", "Appointments");
    const shop = createLocalPreview("We want an online shop with shipping and card payments for handmade pottery.", "paragraph", "Pottery shop");
    expect(booking.projectTitle).toBe("Appointments");
    expect(booking.plans[0].summary).toContain("booking app");
    expect(shop.plans[0].summary).toContain("pottery");
    expect(booking.questions.some((q) => q.id === "shared-delivery")).toBe(false);
    expect(getBriefAssumptions(booking).map((item) => item.detail).join(" ")).not.toContain("cake");
  });

  it("does not promote builder defaults into approved client choices", () => {
    const brief = createLocalPreview("We need an appointment booking app for a small clinic.", "paragraph");
    const snapshot = buildV1Snapshot(brief, null, null);
    expect(snapshot.confirmedScope.some((item) => item.id.startsWith("q-"))).toBe(false);
    expect(snapshot.whoProvidesWhat.some((item) => item.text.includes("pickup"))).toBe(false);
  });

  it("includes commerce assumptions when the brief describes a shop", () => {
    const shop = createLocalPreview("We need a website for our pottery shop with a product catalogue.", "paragraph");
    expect(shop.questions.map((question) => question.id)).toEqual(expect.arrayContaining([
      "shared-content", "shared-domain", "shared-delivery", "shared-payment",
    ]));
  });
});
