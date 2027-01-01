import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateObject } from "ai";
import { z } from "zod";
import {
  type ChatMessage,
  type CreateBriefResponse,
  type EvidenceItem,
  type PlanInterpretation,
  type ReviewQuestion,
  type VagueWordFlag,
} from "./contract";

const vagueTerms: Record<string, string> = {
  modern: "Visual style needs examples or a more specific description.",
  simple: "Could describe different levels of functionality.",
  clean: "Could refer to visual style or a simplified user flow.",
  soon: "No exact date is stated.",
  quickly: "No measurable timing is stated.",
  easily: "The expected editing steps are not defined.",
  fast: "No measurable timing is stated.",
  minimal: "The intended scope is not defined.",
  premium: "The visual or service standard needs examples.",
  asap: "No exact date is stated.",
};

function normalizeQuote(text: string) {
  return text.normalize("NFKC").replace(/\s+/g, " ").trim().toLocaleLowerCase();
}

export function cleanMessages(rawText: string, inputMode: "chat" | "paragraph"): ChatMessage[] {
  const lines = rawText.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (inputMode === "paragraph") {
    return [{ id: "m1", speaker: "Client", role: "client", text: lines.join(" ") }];
  }

  const unlabeledSpeakers = new Set<string>();
  for (const line of lines) {
    const match = line.match(/^(?:\[([^\]]+)\]\s*)?([^:]{1,80}):\s*(.*)$/);
    if (!match) continue;
    const rawSpeaker = match[2].trim();
    const hasRoleTag = /\((?:client|builder)\)/i.test(rawSpeaker);
    const plainRole = rawSpeaker.match(/^(client|customer|builder|developer)$/i)?.[1];
    if (!hasRoleTag && !plainRole) unlabeledSpeakers.add(rawSpeaker);
  }

  const messages: ChatMessage[] = [];
  for (const line of lines) {
    const match = line.match(/^(?:\[([^\]]+)\]\s*)?([^:]{1,80}):\s*(.*)$/);
    if (!match) {
      const previous = messages.at(-1);
      if (previous) previous.text += ` ${line}`;
      else messages.push({ id: "m1", speaker: "Client", role: "client", text: line });
      continue;
    }
    const [, stamp, rawSpeaker, text] = match;
    const speaker = rawSpeaker.trim().replace(/\s*\((?:client|builder)\)\s*$/i, "").trim();
    const roleTag = rawSpeaker.match(/\((client|builder)\)/i)?.[1]?.toLowerCase();
    const plainRole = rawSpeaker.trim().match(/^(client|customer|builder|developer)$/i)?.[1]?.toLowerCase();
    const role = roleTag === "client" || plainRole === "client" || plainRole === "customer"
      ? "client"
      : roleTag === "builder" || plainRole === "builder" || plainRole === "developer"
        ? "builder"
        : unlabeledSpeakers.size === 1 && unlabeledSpeakers.has(rawSpeaker.trim())
          ? "client"
          : "unknown";
    const msg: ChatMessage = { id: `m${messages.length + 1}`, speaker, role, text: text.trim() };
    if (stamp) {
      msg.originalTimestamp = stamp;
      const parsed = new Date(stamp);
      if (!Number.isNaN(parsed.getTime())) msg.timestamp = parsed.toISOString();
    }
    messages.push(msg);
  }
  return messages;
}

export function scanVagueWords(messages: ChatMessage[]): VagueWordFlag[] {
  const result: VagueWordFlag[] = [];
  for (const message of messages) {
    for (const [word, reason] of Object.entries(vagueTerms)) {
      if (new RegExp(`\\b${word}\\b`, "i").test(message.text)) result.push({ word, messageId: message.id, reason });
    }
  }
  return result;
}

export function verifyEvidence(items: EvidenceItem[], messages: ChatMessage[]): EvidenceItem[] {
  return items.map((item) => {
    if (!item.exactQuote) return item.status === "confirmed" ? { ...item, status: "unclear", sourceMessageId: undefined, speakerRole: undefined } : item;
    const quote = normalizeQuote(item.exactQuote);
    const source = messages.find((message) => normalizeQuote(message.text).includes(quote));
    if (!source) return { ...item, status: "unclear", sourceMessageId: undefined, speakerRole: undefined };
    if (source.role !== "client") return { ...item, status: "unclear", sourceMessageId: source.id, speakerRole: source.role };
    if (item.status === "confirmed" && (/\b(?:maybe|might|could|not sure|unsure|possibly|perhaps)\b/i.test(item.exactQuote) || scanVagueWords([source]).some((flag) => normalizeQuote(item.exactQuote!).includes(normalizeQuote(flag.word))))) {
      return { ...item, status: "unclear", sourceMessageId: source.id, speakerRole: source.role };
    }
    return { ...item, sourceMessageId: source.id, speakerRole: source.role };
  });
}

const PlanSchema = z.object({ name: z.string(), summary: z.string(), effortLabel: z.enum(["fastest", "standard", "adds_time_cost"]), keyDecisions: z.array(z.string()).min(2).max(6) });
const ModelResultSchema = z.object({
  plan: PlanSchema,
  evidence: z.array(z.object({ topic: z.string(), summary: z.string(), status: z.enum(["confirmed", "unclear", "missing", "silent_assumption"]), exactQuote: z.string().optional() })).max(12),
  questions: z.array(z.object({ prompt: z.string(), whyItMatters: z.string(), relatedQuote: z.string().optional(), options: z.array(z.object({ label: z.string(), description: z.string(), effortLabel: z.enum(["fastest", "standard", "adds_time_cost"]), preselected: z.boolean().optional() })).min(2).max(4) })).max(7),
});

const sharedChecklist = [
  ["content", "Who provides final text, photos, and other content?"],
  ["domain", "Who owns the domain and hosting accounts?"],
  ["delivery", "What delivery or handoff is included?"],
  ["payment", "Are payment processing and transaction fees in scope?"],
] as const;

export function rankQuestions(questions: ReviewQuestion[], limit = 7): ReviewQuestion[] {
  const score = (question: ReviewQuestion) => {
    const words = question.prompt.toLowerCase();
    const highRework = /payment|delivery|domain|content|launch|deadline|order|account/.test(words) ? 4 : 0;
    const hasCostlyOption = question.options.some((option) => option.effortLabel === "adds_time_cost") ? 2 : 0;
    const quoteAnchored = question.relatedQuote ? 1 : 0;
    return highRework + hasCostlyOption + quoteAnchored;
  };
  return [...questions].sort((a, b) => score(b) - score(a) || a.rank - b.rank).slice(0, limit).map((question, index) => ({ ...question, rank: index + 1 }));
}

export function getGeminiModelId() {
  return process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
}

function deterministicResult(messages: ChatMessage[]) {
  const clientText = messages.filter((m) => m.role === "client").map((m) => m.text).join(" ");
  const candidates = messages.filter((m) => m.role === "client");
  const explicit = (needle: RegExp) => candidates.find((m) => needle.test(m.text));
  const evidence: EvidenceItem[] = [];
  for (const [topic, re] of [["Timeline", /\b(?:by|on|before)\s+[^,.!?]+/i], ["Requested functionality", /\b(?:need|want|must|should)\b[^.!?]+/i]] as const) {
    const found = explicit(re);
    if (found) { const quote = found.text.match(re)?.[0] ?? found.text; evidence.push({ id: `e${evidence.length + 1}`, topic, summary: "Client stated this directly; confirm exact scope in review.", status: "confirmed", exactQuote: quote, sourceMessageId: found.id, speakerRole: "client" }); }
  }
  const builderOnly = messages.find((m) => m.role === "builder");
  if (builderOnly) evidence.push({ id: `e${evidence.length + 1}`, topic: "Builder suggestions", summary: "A builder suggestion has not been confirmed by the client.", status: "unclear", exactQuote: builderOnly.text, sourceMessageId: builderOnly.id, speakerRole: "builder" });
  const vague = scanVagueWords(messages);
  for (const item of vague.slice(0, 3)) {
    const source = messages.find((m) => m.id === item.messageId)!;
    const quote = source.text.match(new RegExp(`[^.!?]*\\b${item.word}\\b[^.!?]*`, "i"))?.[0]?.trim();
    evidence.push({ id: `e${evidence.length + 1}`, topic: `Meaning of “${item.word}”`, summary: item.reason, status: "unclear", ...(quote ? { exactQuote: quote, sourceMessageId: source.id, speakerRole: source.role } : {}) });
  }
  const plans: PlanInterpretation[] = [
    { id: "plan-a", name: "Lean first release", summary: "Deliver the core request with the fewest dependencies.", effortLabel: "fastest", keyDecisions: ["Core pages and content", "Contact or inquiry flow", "Defer unresolved integrations"] },
    { id: "plan-b", name: "Complete standard build", summary: "Cover the stated needs with a small managed workflow.", effortLabel: "standard", keyDecisions: ["Core pages and content", "Structured request flow", "Basic owner update controls"] },
    { id: "plan-c", name: "Expanded platform", summary: "Add automation and operational tooling for a larger launch.", effortLabel: "adds_time_cost", keyDecisions: ["Core pages and content", "Payments or advanced workflow", "Reporting and admin controls"] },
  ];
  const questions: ReviewQuestion[] = [];
  for (const [key, prompt] of sharedChecklist) {
    const words = key === "content" ? /photos|copy|content|text/i : key === "domain" ? /domain|hosting/i : key === "delivery" ? /delivery|handoff/i : /payment|checkout|pay/i;
    if (!words.test(clientText)) questions.push({ id: `shared-${key}`, prompt, whyItMatters: "This assumption is shared by all three plans and can change ownership or scope.", rank: questions.length + 1, options: [{ id: `${key}-client`, label: "Client provides/confirms", description: "Client supplies the details or account.", effortLabel: "fastest", preselected: false }, { id: `${key}-builder`, label: "Builder includes setup", description: "Builder handles this as part of the work.", effortLabel: "adds_time_cost", preselected: false }] });
  }
  const ambiguities = vague.slice(0, 2);
  for (const flag of ambiguities) {
    const source = messages.find((m) => m.id === flag.messageId)!;
    questions.push({ id: `clarify-${flag.messageId}-${flag.word}`, prompt: `What does “${flag.word}” mean for this project?`, whyItMatters: flag.reason, relatedQuote: source.text, rank: questions.length + 1, options: [{ id: `clarify-${flag.word}-basic`, label: "Keep the first release small", description: "Agree a short, specific baseline.", effortLabel: "fastest", preselected: false }, { id: `clarify-${flag.word}-expanded`, label: "Include a more complete version", description: "Write down the extra details before build.", effortLabel: "standard", preselected: false }] });
  }
  return { evidence, plans, questions: questions.slice(0, 7).map((q, i) => ({ ...q, rank: i + 1 })) };
}

export async function analyzeRequest(input: { rawText: string; inputMode: "chat" | "paragraph"; projectTitle?: string; forceDemo?: boolean }): Promise<{ messages: ChatMessage[]; vagueWords: VagueWordFlag[]; evidence: EvidenceItem[]; plans: PlanInterpretation[]; questions: ReviewQuestion[]; mode: "live" | "demo"; latencyMs: number }> {
  const started = Date.now();
  const messages = cleanMessages(input.rawText, input.inputMode);
  const vagueWords = scanVagueWords(messages);
  const key = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  let mode: "live" | "demo" = "demo";
  let candidates = deterministicResult(messages);
  if (key && !input.forceDemo) {
    const google = createGoogleGenerativeAI({ apiKey: key });
    const text = messages.map((m) => `${m.speaker} (${m.role}): ${m.text}`).join("\n");
    try {
      const results = await Promise.all([0, 1, 2].map((index) => generateObject({
        model: google(getGeminiModelId()), schema: ModelResultSchema,
        prompt: `You are independent builder ${index + 1}. Propose one plausible project scope with a different level of effort. Never invent client statements. Mark unverified claims unclear. Return at most 7 clarification questions.\n\nClient request:\n${text}`,
        maxOutputTokens: 1400,
      })));
      const modelEvidence = results.flatMap((r, planIndex) => r.object.evidence.map((e, itemIndex) => ({ ...e, id: `model-e-${planIndex}-${itemIndex}`, topic: e.topic, summary: e.summary })));
      const checked = verifyEvidence(modelEvidence, messages);
      const plans = results.map((r, i) => ({ id: `plan-${String.fromCharCode(97 + i)}`, ...r.object.plan }));
      const ranked = results.flatMap((r) => r.object.questions).map((q, i) => ({
        ...q, score: (q.options.some((o) => o.effortLabel === "adds_time_cost") ? 3 : 0) + (q.relatedQuote ? 1 : 0) + (q.prompt.match(/payment|delivery|content|domain|deadline|order/i) ? 2 : 0), index: i,
      })).sort((a, b) => b.score - a.score || a.index - b.index);
      const shared = deterministicResult(messages).questions.filter((q) => q.id.startsWith("shared-"));
      const modelQuestionLimit = Math.max(0, 7 - shared.length);
      const questions: ReviewQuestion[] = ranked.slice(0, modelQuestionLimit).map((q, i) => ({ id: `question-${i + 1}`, prompt: q.prompt, whyItMatters: q.whyItMatters, relatedQuote: q.relatedQuote, rank: i + 1, options: q.options.map((o, j) => ({ id: `question-${i + 1}-option-${j + 1}`, ...o, preselected: o.preselected ?? false })) }));
      candidates = { plans, evidence: checked, questions: rankQuestions([...questions, ...shared]) };
      mode = "live";
    } catch (error) {
      console.error("[BriefReady] Gemini analysis failed; using demo mode.", error instanceof Error ? error.message : error);
      mode = "demo";
    }
  }
  candidates.evidence = verifyEvidence(candidates.evidence, messages);
  candidates.questions = rankQuestions(candidates.questions);
  return { ...candidates, messages, vagueWords, mode, latencyMs: Date.now() - started };
}

export function toResponse(briefId: string, title: string, result: Awaited<ReturnType<typeof analyzeRequest>>): CreateBriefResponse {
  return { briefId, projectTitle: title, mode: result.mode, createdAt: new Date().toISOString(), messages: result.messages, vagueWords: result.vagueWords, evidence: result.evidence, plans: result.plans, questions: result.questions };
}

export function deriveNotIncluded(questions: ReviewQuestion[], selectedOptionIds: string[]) {
  const selected = new Set(selectedOptionIds);
  return questions.flatMap((question) => question.options.filter((option) => !selected.has(option.id)).map((option) => option.label));
}
