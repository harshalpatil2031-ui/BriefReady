import type { CreateBriefResponse, InputMode } from "./contract";
import { cleanMessages, deterministicResult, scanVagueWords, verifyEvidence, rankQuestions } from "./analysis-core";

export function createLocalPreview(rawText: string, inputMode: InputMode, projectTitle?: string): CreateBriefResponse {
  const messages = cleanMessages(rawText, inputMode);
  const result = deterministicResult(messages);
  return {
    briefId: `demo-${Date.now()}`,
    projectTitle: projectTitle?.trim() || "Untitled client brief",
    mode: "demo",
    createdAt: new Date().toISOString(),
    messages,
    vagueWords: scanVagueWords(messages),
    evidence: verifyEvidence(result.evidence, messages),
    plans: result.plans,
    questions: rankQuestions(result.questions),
  };
}
