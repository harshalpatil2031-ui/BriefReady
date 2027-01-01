import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { REQUEST_FIXTURES, getFixtureById } from "../../fixtures";
import {
  analyzeRequest,
  cleanMessages,
  deriveNotIncluded,
  rankQuestions,
  scanVagueWords,
  verifyEvidence,
} from "./analysis";
import {
  CreateBriefRequestSchema,
  QuestionAnswerSchema,
  ReviewQuestionSchema,
  type EvidenceItem,
} from "./contract";

describe("core checks across all 10 request fixtures", () => {
  const originalKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

  beforeEach(() => {
    delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  });

  afterEach(() => {
    if (originalKey === undefined) {
      delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    } else {
      process.env.GOOGLE_GENERATIVE_AI_API_KEY = originalKey;
    }
    vi.restoreAllMocks();
  });

  it("loads all 10 fixtures cleanly", () => {
    expect(REQUEST_FIXTURES).toHaveLength(10);
  });

  it("runs deterministic demo analysis on every fixture with 3 plans, <=7 questions, and verified evidence", async () => {
    for (const fixture of REQUEST_FIXTURES) {
      const result = await analyzeRequest({
        rawText: fixture.rawInput,
        inputMode: fixture.format,
        projectTitle: fixture.title,
        forceDemo: true,
      });

      expect(result.mode).toBe("demo");
      expect(result.messages.length).toBeGreaterThanOrEqual(1);
      expect(result.plans).toHaveLength(3);
      expect(result.questions.length).toBeGreaterThan(0);
      expect(result.questions.length).toBeLessThanOrEqual(7);
      expect(result.questions.map((q) => q.rank)).toEqual(
        result.questions.map((_, i) => i + 1)
      );

      // Every confirmed item must come from a client message and have a matching quote
      for (const item of result.evidence.filter((e) => e.status === "confirmed")) {
        expect(item.exactQuote).toBeTruthy();
        expect(item.speakerRole).toBe("client");
        const source = result.messages.find((m) => m.id === item.sourceMessageId);
        expect(source).toBeDefined();
        expect(source?.role).toBe("client");
      }
    }
  });

  it("never confirms any nonConfirmedTrap claim across all 10 fixtures", () => {
    for (const fixture of REQUEST_FIXTURES) {
      const messages = cleanMessages(fixture.rawInput, fixture.format);
      const traps: EvidenceItem[] = fixture.nonConfirmedTraps.map((trap, i) => ({
        id: `trap-${fixture.id}-${i}`,
        topic: `Trap ${i + 1}`,
        summary: trap.claim,
        status: "confirmed",
        exactQuote: trap.claim,
      }));
      const verified = verifyEvidence(traps, messages);
      for (const item of verified) {
        expect(item.status, `${fixture.id}: "${item.exactQuote}" should not be confirmed`).not.toBe("confirmed");
      }
    }
  });

  it("verifies verbatim client quotes in explicitClientStatements exist in cleaned messages", () => {
    for (const fixture of REQUEST_FIXTURES) {
      const messages = cleanMessages(fixture.rawInput, fixture.format);
      const joined = messages.map((m) => m.text).join(" ");
      for (const statement of fixture.explicitClientStatements) {
        expect(joined, `${fixture.id}: missing quote "${statement.quote}"`).toContain(
          statement.quote
        );
      }
    }
  });

  it("cleans multi-speaker chats and handles timestamps without losing wording", () => {
    const bakery = getFixtureById("01-bakery")!;
    const messages = cleanMessages(bakery.rawInput, "chat");
    expect(messages).toHaveLength(7);
    expect(messages[0]).toMatchObject({
      id: "m1",
      speaker: "Ananya",
      role: "client",
      originalTimestamp: "12/30/26, 10:14 AM",
    });
    expect(messages[2]).toMatchObject({
      id: "m3",
      speaker: "Rohan",
      role: "builder",
      originalTimestamp: "12/30/26, 10:19 AM",
    });

    // Builder claim in 01-bakery must never become confirmed
    const [checkedBuilder] = verifyEvidence(
      [
        {
          id: "e-builder",
          topic: "Online checkout",
          summary: "Razorpay checkout",
          status: "confirmed",
          exactQuote: "I can add a full online checkout with Razorpay and delivery tracking too.",
        },
      ],
      messages
    );
    expect(checkedBuilder.status).toBe("unclear");
    expect(checkedBuilder.speakerRole).toBe("builder");
  });

  it("handles conflicting multi-speaker chat without guessing roles for untagged co-founders", () => {
    const conflict = getFixtureById("07-conflicting-messages")!;
    const messages = cleanMessages(conflict.rawInput, "chat");
    expect(messages).toHaveLength(5);
    expect(messages.every((m) => m.role === "unknown")).toBe(true);

    // Since roles are unknown, no claim from either co-founder should auto-confirm
    const candidates: EvidenceItem[] = [
      {
        id: "c1",
        topic: "Rider app",
        summary: "Rider app from day one",
        status: "confirmed",
        exactQuote: "a delivery rider app from day one.",
      },
      {
        id: "c2",
        topic: "WhatsApp lean scope",
        summary: "Budget capped at 25k",
        status: "confirmed",
        exactQuote: "weekly menu, one WhatsApp button to order, budget capped at ₹25,000.",
      },
    ];
    expect(verifyEvidence(candidates, messages).map((e) => e.status)).toEqual([
      "unclear",
      "unclear",
    ]);
  });

  it("flags vague wording heavily in 05-vague-deadline", () => {
    const vague = getFixtureById("05-vague-deadline")!;
    const messages = cleanMessages(vague.rawInput, vague.format);
    const flagged = scanVagueWords(messages).map((w) => w.word.toLowerCase());
    expect(flagged).toEqual(
      expect.arrayContaining(["modern", "clean", "simple", "soon", "asap", "fast"])
    );
  });

  it("surfaces shared assumptions even when all 3 plans agree (08-shared-assumption)", async () => {
    const shared = getFixtureById("08-shared-assumption")!;
    const result = await analyzeRequest({
      rawText: shared.rawInput,
      inputMode: shared.format,
      projectTitle: shared.title,
      forceDemo: true,
    });
    const ids = result.questions.map((q) => q.id);
    expect(ids).toEqual(expect.arrayContaining(["shared-content", "shared-domain"]));
    expect(ids).not.toContain("shared-payment");
    expect(ids).not.toContain("shared-delivery");
    expect(result.plans).toHaveLength(3);
  });

  it("supports 'Not sure / Decide later' and 'That's not what I meant' answers", () => {
    const undecided = QuestionAnswerSchema.parse({
      questionId: "q2",
      decideLater: true,
    });
    expect(undecided.decideLater).toBe(true);
    expect(undecided.selectedOptionId).toBeUndefined();

    const correction = QuestionAnswerSchema.parse({
      questionId: "q1",
      decideLater: false,
      meaningCorrection: "That's not what I meant — we use one Google Sheet every Friday.",
    });
    expect(correction.meaningCorrection).toContain("That's not what I meant");

    // Verify 09-client-correction keeps rejected builder claim unconfirmed
    const correctionFixture = getFixtureById("09-client-correction")!;
    const messages = cleanMessages(correctionFixture.rawInput, "chat");
    const [rejected] = verifyEvidence(
      [
        {
          id: "erp",
          topic: "School ERP",
          summary: "Full school ERP with fee billing",
          status: "confirmed",
          exactQuote: "I'll build a full school ERP with fee billing, homework uploads, live video classes, and parent chat.",
        },
      ],
      messages
    );
    expect(rejected.status).toBe("unclear");
    expect(rejected.speakerRole).toBe("builder");
  });

  it("rejects empty/short input and unaccepted AI notice via CreateBriefRequestSchema", () => {
    expect(
      CreateBriefRequestSchema.safeParse({
        rawText: "",
        inputMode: "paragraph",
        aiNoticeAccepted: true,
      }).success
    ).toBe(false);

    expect(
      CreateBriefRequestSchema.safeParse({
        rawText: "Too short",
        inputMode: "paragraph",
        aiNoticeAccepted: true,
      }).success
    ).toBe(false);

    expect(
      CreateBriefRequestSchema.safeParse({
        rawText: "We need a bakery website with pickup orders and menu catalog.",
        inputMode: "paragraph",
        aiNoticeAccepted: false,
      }).success
    ).toBe(false);
  });

  it("falls back safely to labeled demo mode when AI provider throws or returns malformed output", async () => {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = "test-invalid-key-for-fallback";
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValue(
      new Error("Simulated malformed provider response")
    );

    const bakery = getFixtureById("01-bakery")!;
    const result = await analyzeRequest({
      rawText: bakery.rawInput,
      inputMode: "chat",
      projectTitle: bakery.title,
    });

    expect(result.mode).toBe("demo");
    expect(result.plans).toHaveLength(3);
    expect(result.questions.length).toBeLessThanOrEqual(7);
    expect(result.evidence.some((e) => e.exactQuote === "I can add a full online checkout with Razorpay and delivery tracking too." && e.status === "confirmed")).toBe(false);

    fetchSpy.mockRestore();
    errSpy.mockRestore();
  });

  it("caps ranked questions at 7 and derives exclusions from unselected options", () => {
    const makeQ = (id: string, prompt: string) =>
      ReviewQuestionSchema.parse({
        id,
        prompt,
        whyItMatters: "Impacts scope",
        rank: 5,
        options: [
          { id: `${id}-a`, label: `Keep ${id}`, description: "Minimal", effortLabel: "fastest" },
          { id: `${id}-b`, label: `Add ${id}`, description: "Expanded", effortLabel: "adds_time_cost" },
        ],
      });
    const many = Array.from({ length: 10 }, (_, i) =>
      makeQ(`q${i}`, i === 8 ? "Online payment checkout?" : `Question ${i}`)
    );
    const ranked = rankQuestions(many);
    expect(ranked).toHaveLength(7);
    expect(ranked[0].id).toBe("q8");
    expect(deriveNotIncluded([ranked[0]], ["q8-a"])).toEqual(["Add q8"]);
  });
});
