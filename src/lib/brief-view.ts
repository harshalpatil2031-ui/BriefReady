import type { CreateBriefResponse, SharedAssumption } from "./contract";

/** Derive the checklist from this analysis so it also works outside the bakery demo. */
export function getBriefAssumptions(brief: Pick<CreateBriefResponse, "evidence" | "questions">): SharedAssumption[] {
  const items: SharedAssumption[] = brief.evidence
    .filter((item) => item.status === "silent_assumption")
    .map((item) => ({ id: `evidence-${item.id}`, topic: item.topic, detail: item.summary, acknowledged: false }));
  for (const question of brief.questions.filter((item) => item.id.startsWith("shared-"))) {
    items.push({ id: question.id, topic: question.prompt, detail: question.whyItMatters, acknowledged: false });
  }
  return items.filter((item, index) => items.findIndex((other) => other.topic.toLowerCase() === item.topic.toLowerCase()) === index);
}
