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

import { cleanMessages, scanVagueWords, verifyEvidence, rankQuestions, deterministicResult } from "./analysis-core";
export { cleanMessages, scanVagueWords, verifyEvidence, rankQuestions } from "./analysis-core";


const PlanSchema = z.object({ name: z.string(), summary: z.string(), effortLabel: z.enum(["fastest", "standard", "adds_time_cost"]), keyDecisions: z.array(z.string()).min(2).max(6) });
const ModelResultSchema = z.object({
  plan: PlanSchema,
  evidence: z.array(z.object({ topic: z.string(), summary: z.string(), status: z.enum(["confirmed", "unclear", "missing", "silent_assumption"]), exactQuote: z.string().optional() })).max(12),
  questions: z.array(z.object({ prompt: z.string(), whyItMatters: z.string(), relatedQuote: z.string().optional(), options: z.array(z.object({ label: z.string(), description: z.string(), effortLabel: z.enum(["fastest", "standard", "adds_time_cost"]), preselected: z.boolean().optional() })).min(2).max(4) })).max(7),
});



export function getGeminiModelId() {
  return process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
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
        maxOutputTokens: 2400,
        maxRetries: 0,
        abortSignal: AbortSignal.timeout(10000),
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
  const seenEvidence = new Set<string>();
  candidates.evidence = candidates.evidence.filter((item) => {
    const key = `${item.topic}|${item.exactQuote ?? item.summary}|${item.status}`.toLowerCase().replace(/\s+/g, " ");
    if (seenEvidence.has(key)) return false;
    seenEvidence.add(key);
    return true;
  });
  candidates.questions = rankQuestions(candidates.questions);
  return { ...candidates, messages, vagueWords, mode, latencyMs: Date.now() - started };
}

export function toResponse(briefId: string, title: string, result: Awaited<ReturnType<typeof analyzeRequest>>): CreateBriefResponse {
  return { briefId, projectTitle: title, mode: result.mode, createdAt: new Date().toISOString(), messages: result.messages, vagueWords: result.vagueWords, evidence: result.evidence, plans: result.plans, questions: result.questions };
}

export function deriveNotIncluded(questions: ReviewQuestion[], selectedOptionIds: string[]) {
  const selected = new Set(selectedOptionIds);
  return questions.filter((question) => question.options.some((option) => selected.has(option.id)))
    .flatMap((question) => question.options.filter((option) => !selected.has(option.id)).map((option) => option.label));
}
