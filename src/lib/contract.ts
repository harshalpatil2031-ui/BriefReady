import { z } from "zod";

/**
 * Shared BriefReady API Contract (aligned with Issue 1 & Issue 2).
 *
 * Person 2 (Issue 2 / Issue 5 / Issue 8) can implement POST /api/briefs
 * returning `CreateBriefResponseSchema` so the request form connects seamlessly.
 */

export const EvidenceStatusSchema = z.enum([
  "confirmed",
  "unclear",
  "missing",
  "silent_assumption",
]);

export type EvidenceStatus = z.infer<typeof EvidenceStatusSchema>;

export const EVIDENCE_STATUS_META: Record<
  EvidenceStatus,
  {
    label: string;
    shortLabel: string;
    description: string;
  }
> = {
  confirmed: {
    label: "Confirmed",
    shortLabel: "Confirmed",
    description: "Supported by an explicit client statement or answer",
  },
  unclear: {
    label: "Unclear",
    shortLabel: "Unclear",
    description: "The wording has more than one plausible interpretation",
  },
  missing: {
    label: "Missing",
    shortLabel: "Missing",
    description: "A relevant decision has no answer yet",
  },
  silent_assumption: {
    label: "Silent Assumption",
    shortLabel: "Assumption",
    description: "A shared assumption that still needs confirmation",
  },
};

export const SpeakerRoleSchema = z.enum(["client", "builder", "unknown"]);
export type SpeakerRole = z.infer<typeof SpeakerRoleSchema>;

export const InputModeSchema = z.enum(["chat", "paragraph"]);
export type InputMode = z.infer<typeof InputModeSchema>;

export const EffortLabelSchema = z.enum([
  "fastest",
  "standard",
  "adds_time_cost",
]);
export type EffortLabel = z.infer<typeof EffortLabelSchema>;

export const EFFORT_LABEL_TEXT: Record<EffortLabel, string> = {
  fastest: "Fastest",
  standard: "Standard",
  adds_time_cost: "Adds time/cost",
};

export const ChatMessageSchema = z.object({
  id: z.string(),
  speaker: z.string(),
  role: SpeakerRoleSchema,
  text: z.string(),
  originalTimestamp: z.string().optional(),
  timestamp: z.string().datetime().optional(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

export const VagueWordFlagSchema = z.object({
  word: z.string(),
  messageId: z.string(),
  reason: z.string(),
});
export type VagueWordFlag = z.infer<typeof VagueWordFlagSchema>;

export const EvidenceItemSchema = z.object({
  id: z.string(),
  topic: z.string(),
  summary: z.string(),
  status: EvidenceStatusSchema,
  exactQuote: z.string().optional(),
  sourceMessageId: z.string().optional(),
  speakerRole: SpeakerRoleSchema.optional(),
});
export type EvidenceItem = z.infer<typeof EvidenceItemSchema>;

export const PlanInterpretationSchema = z.object({
  id: z.string(),
  name: z.string(),
  summary: z.string(),
  effortLabel: EffortLabelSchema,
  keyDecisions: z.array(z.string()),
});
export type PlanInterpretation = z.infer<typeof PlanInterpretationSchema>;

export const ReviewOptionSchema = z.object({
  id: z.string(),
  label: z.string(),
  description: z.string(),
  effortLabel: EffortLabelSchema,
  preselected: z.boolean().default(false),
});
export type ReviewOption = z.infer<typeof ReviewOptionSchema>;

export const ReviewQuestionSchema = z.object({
  id: z.string(),
  prompt: z.string(),
  whyItMatters: z.string(),
  relatedQuote: z.string().optional(),
  rank: z.number().int().min(1).max(7),
  options: z.array(ReviewOptionSchema).min(2),
});
export type ReviewQuestion = z.infer<typeof ReviewQuestionSchema>;

export const QuestionAnswerSchema = z.object({
  questionId: z.string(),
  selectedOptionId: z.string().optional(),
  freeText: z.string().max(2000).optional(),
  decideLater: z.boolean().default(false),
  meaningCorrection: z.string().max(2000).optional(),
});
export type QuestionAnswer = z.infer<typeof QuestionAnswerSchema>;

export const ScopeSectionsSchema = z.object({
  confirmedScope: z.array(z.string()).default([]),
  notIncluded: z.array(z.string()).default([]),
  openDecisions: z.array(z.string()).default([]),
  responsibilities: z.array(z.string()).default([]),
  doneLooksLike: z.array(z.string()).default([]),
});
export type ScopeSections = z.infer<typeof ScopeSectionsSchema>;

export const BriefVersionSchema = z.object({
  id: z.string(),
  briefId: z.string(),
  versionNumber: z.number().int().positive(),
  status: z.enum(["draft", "pending", "approved"]),
  snapshot: ScopeSectionsSchema,
  questions: z.array(ReviewQuestionSchema).max(7).default([]),
  diffNote: z.string().max(1000).optional(),
  timeCostNote: z.string().max(1000).optional(),
  createdAt: z.string().datetime(),
  approvedAt: z.string().datetime().optional(),
  approvedBy: z.string().max(120).optional(),
});
export type BriefVersion = z.infer<typeof BriefVersionSchema>;

export const ApprovalSchema = z.object({
  typedName: z.string().trim().min(1).max(120),
  explicitApproval: z.literal(true),
});
export type Approval = z.infer<typeof ApprovalSchema>;

export const BriefRecordSchema = z.object({
  id: z.string(),
  projectTitle: z.string(),
  rawText: z.string(),
  inputMode: InputModeSchema,
  messages: z.array(ChatMessageSchema),
  evidence: z.array(EvidenceItemSchema),
  vagueWords: z.array(VagueWordFlagSchema),
  plans: z.array(PlanInterpretationSchema),
  questions: z.array(ReviewQuestionSchema).max(7),
  answers: z.array(QuestionAnswerSchema).default([]),
  selectedOptionIds: z.array(z.string()).default([]),
  versions: z.array(BriefVersionSchema).default([]),
  builderToken: z.string(),
  clientToken: z.string(),
  createdAt: z.string().datetime(),
});
export type BriefRecord = z.infer<typeof BriefRecordSchema>;

export const SaveReviewRequestSchema = z.object({
  questions: z.array(ReviewQuestionSchema).max(7),
  evidence: z.array(EvidenceItemSchema),
  plans: z.array(PlanInterpretationSchema),
  selectedOptionIds: z.array(z.string()).default([]),
});
export type SaveReviewRequest = z.infer<typeof SaveReviewRequestSchema>;

export const ClientAnswersRequestSchema = z.object({
  answers: z.array(QuestionAnswerSchema).max(7),
});
export type ClientAnswersRequest = z.infer<typeof ClientAnswersRequestSchema>;

export const ChangeRequestSchema = z.object({
  requestedChanges: z.array(z.string().trim().min(1).max(500)).min(1).max(20),
  removeItems: z.array(z.string().trim().min(1).max(500)).max(20).default([]),
  timeCostNote: z.string().max(1000).optional(),
});
export type ChangeRequest = z.infer<typeof ChangeRequestSchema>;

export const CreateBriefRequestSchema = z.object({
  projectTitle: z.string().trim().max(120).optional(),
  rawText: z
    .string()
    .trim()
    .min(20, "Paste at least a short sentence or chat excerpt (20+ characters).")
    .max(20000, "Please keep the pasted text under 20,000 characters."),
  inputMode: InputModeSchema,
  aiNoticeAccepted: z.literal(true, {
    errorMap: () => ({
      message: "Please confirm you understand how pasted text is processed.",
    }),
  }),
  useDemoMode: z.boolean().default(false),
});
export type CreateBriefRequest = z.infer<typeof CreateBriefRequestSchema>;

export const CreateBriefResponseSchema = z.object({
  briefId: z.string(),
  projectTitle: z.string(),
  mode: z.enum(["live", "demo"]),
  createdAt: z.string(),
  messages: z.array(ChatMessageSchema),
  vagueWords: z.array(VagueWordFlagSchema),
  evidence: z.array(EvidenceItemSchema),
  plans: z.array(PlanInterpretationSchema),
  questions: z.array(ReviewQuestionSchema).max(7),
  builderToken: z.string().optional(),
  clientToken: z.string().optional(),
  latencyMs: z.number().nonnegative().optional(),
});
export type CreateBriefResponse = z.infer<typeof CreateBriefResponseSchema>;
