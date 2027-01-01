import type { ChatMessage, EvidenceItem, PlanInterpretation, ReviewQuestion, VagueWordFlag } from "./contract";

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
  const seen = new Set<string>();
  return [...questions].sort((a, b) => score(b) - score(a) || a.rank - b.rank)
    .filter((question) => {
      const key = normalizeQuote(question.prompt);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, limit).map((question, index) => ({ ...question, rank: index + 1 }));
}

export function deterministicResult(messages: ChatMessage[]) {
  const clientText = messages.filter((m) => m.role === "client").map((m) => m.text).join(" ");
  const candidates = messages.filter((m) => m.role === "client");
  const explicit = (needle: RegExp) => candidates.find((m) => needle.test(m.text));
  const evidence: EvidenceItem[] = [];
  for (const [topic, re] of [["Timeline", /\b(?:by|on|before)\s+[^,.!?]+/i], ["Requested functionality", /\b(?:need|want|must|should)\b[^.!?]+/i]] as const) {
    const found = explicit(re);
    if (found) { const quote = found.text.match(re)?.[0] ?? found.text; evidence.push({ id: `e${evidence.length + 1}`, topic, summary: quote, status: "confirmed", exactQuote: quote, sourceMessageId: found.id, speakerRole: "client" }); }
  }
  const builderOnly = messages.find((m) => m.role === "builder");
  if (builderOnly) evidence.push({ id: `e${evidence.length + 1}`, topic: "Builder suggestions", summary: "A builder suggestion has not been confirmed by the client.", status: "unclear", exactQuote: builderOnly.text, sourceMessageId: builderOnly.id, speakerRole: "builder" });
  const vague = scanVagueWords(messages);
  for (const item of vague.slice(0, 3)) {
    const source = messages.find((m) => m.id === item.messageId)!;
    const quote = source.text.match(new RegExp(`[^.!?]*\\b${item.word}\\b[^.!?]*`, "i"))?.[0]?.trim();
    evidence.push({ id: `e${evidence.length + 1}`, topic: `Meaning of “${item.word}”`, summary: item.reason, status: "unclear", ...(quote ? { exactQuote: quote, sourceMessageId: source.id, speakerRole: source.role } : {}) });
  }
  const requested = evidence.filter((item) => item.status === "confirmed").map((item) => item.summary);
  const focus = requested[0] ?? "the client request";
  const plans: PlanInterpretation[] = [
    { id: "plan-a", name: "Lean first release", summary: `Start with the smallest version of ${focus}.`, effortLabel: "fastest", keyDecisions: [...requested.slice(0, 2), "Defer unresolved integrations"] },
    { id: "plan-b", name: "Standard workflow", summary: `Cover the stated needs with a reviewed workflow for ${focus}.`, effortLabel: "standard", keyDecisions: [...requested.slice(0, 2), "Clarify ownership and the complete user flow"] },
    { id: "plan-c", name: "Expanded scope", summary: `Explore additional automation around ${focus}; confirm additions first.`, effortLabel: "adds_time_cost", keyDecisions: [...requested.slice(0, 2), "Explore optional automation", "Confirm any extra reporting or controls"] },
  ];
  const questions: ReviewQuestion[] = [];
  for (const [key, prompt] of sharedChecklist) {
    if (key === "delivery" && !/deliver|shipping|ship|pickup|collection|handoff|physical|product|store|shop/i.test(clientText)) continue;
    if (key === "payment" && !/pay|checkout|purchase|sell|store|shop|order|subscription|booking/i.test(clientText)) continue;
    if (key === "domain" && !/website|web site|domain|hosting|web app|landing page|online site/i.test(clientText)) continue;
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
