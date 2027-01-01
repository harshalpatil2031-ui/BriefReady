import { describe, expect, it } from "vitest";
import { cleanMessages, deriveNotIncluded, rankQuestions, scanVagueWords, verifyEvidence } from "./analysis";
import { ReviewQuestionSchema, type EvidenceItem } from "./contract";
import { SAMPLE_BAKERY_CHAT } from "./sample-bakery";

describe("chat cleaning and evidence checks", () => {
  const messages = cleanMessages(SAMPLE_BAKERY_CHAT, "chat");

  it("cleans timestamps and normalizes speaker labels without changing client words", () => {
    expect(messages).toHaveLength(7);
    expect(messages[0].speaker).toBe("Ananya");
    expect(messages[0].role).toBe("client");
    expect(messages[0].text).toContain("modern website");
    expect(messages[0].originalTimestamp).toBe("12/30/26, 10:14 AM");
  });

  it("keeps paragraph input as client language", () => {
    expect(cleanMessages("Build a page.\nAdd a menu.", "paragraph")[0].text).toBe("Build a page. Add a menu.");
  });

  it("treats a single untagged speaker as the client but leaves multiple untagged speakers unknown", () => {
    expect(cleanMessages("Ananya: We need pickup.", "chat")[0].role).toBe("client");
    expect(cleanMessages("Ananya: We need pickup.\nRohan: I can add delivery.", "chat").map((message) => message.role)).toEqual(["unknown", "unknown"]);
  });

  it("confirms only a matching explicit client quote", () => {
    const candidate: EvidenceItem = { id: "e", topic: "Pickup", summary: "Requested", status: "confirmed", exactQuote: "Oh we definitely need pickup orders from our Pune shop." };
    const [verified] = verifyEvidence([candidate], messages);
    expect(verified.status).toBe("confirmed");
    expect(verified.sourceMessageId).toBe("m4");
  });

  it("does not confirm builder-only claims or invented quotes", () => {
    const inputs: EvidenceItem[] = [
      { id: "builder", topic: "Payment", summary: "Suggested", status: "confirmed", exactQuote: "I can add a full online checkout with Razorpay and delivery tracking too." },
      { id: "invented", topic: "Delivery", summary: "Claim", status: "confirmed", exactQuote: "Client confirmed free nationwide delivery." },
    ];
    expect(verifyEvidence(inputs, messages).map((item) => item.status)).toEqual(["unclear", "unclear"]);
  });

  it("downgrades a confirmed point that has no source quote", () => {
    const [verified] = verifyEvidence([{ id: "e", topic: "x", summary: "y", status: "confirmed" }], messages);
    expect(verified.status).toBe("unclear");
  });

  it("flags vague wording and leaves ambiguous wording unconfirmed", () => {
    const vague = scanVagueWords(messages);
    expect(vague.map((item) => item.word)).toEqual(expect.arrayContaining(["modern", "simple", "soon"]));
    const [verified] = verifyEvidence([{ id: "e", topic: "Style", summary: "Modern", status: "unclear", exactQuote: "We want a modern website" }], messages);
    expect(verified.status).toBe("unclear");
  });
});

describe("question ranking and exclusions", () => {
  const question = (id: string, prompt: string, effortLabel: "fastest" | "adds_time_cost") => ReviewQuestionSchema.parse({ id, prompt, whyItMatters: "Changes scope", rank: 4, options: [{ id: id + "a", label: "A", description: "A", effortLabel }, { id: id + "b", label: "B", description: "B", effortLabel: "standard" }] });

  it("ranks high-rework payment decisions first and caps at seven", () => {
    const ranked = rankQuestions([question("style", "Choose a visual style", "fastest"), question("payment", "Should online payment be included?", "adds_time_cost")]);
    expect(ranked[0].id).toBe("payment");
    expect(ranked.map((item) => item.rank)).toEqual([1, 2]);
    expect(rankQuestions(Array.from({ length: 9 }, (_, i) => question(String(i), "Question " + i, "fastest")))).toHaveLength(7);
  });

  it("derives exclusions from options the client did not select", () => {
    const q = ReviewQuestionSchema.parse({ id: "q", prompt: "Pick", whyItMatters: "Scope", rank: 1, options: [{ id: "basic", label: "Basic", description: "Base", effortLabel: "fastest" }, { id: "checkout", label: "Online checkout", description: "Payment", effortLabel: "adds_time_cost" }] });
    expect(deriveNotIncluded([q], ["basic"])).toEqual(["Online checkout"]);
  });
});
