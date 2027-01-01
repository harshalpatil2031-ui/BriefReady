import { z } from "zod";
import {
  BuilderReviewPayloadSchema, ClientApprovalPayloadSchema, CreateBriefResponseSchema,
  ScopeVersionSnapshotSchema, type CreateBriefResponse,
} from "./contract";

const HISTORY_KEY = "briefready.history.v1";
const HistoryEntrySchema = z.object({
  brief: CreateBriefResponseSchema,
  updatedAt: z.string(),
  review: BuilderReviewPayloadSchema.optional(),
  approval: ClientApprovalPayloadSchema.optional(),
  v2: ScopeVersionSnapshotSchema.optional(),
});
export type HistoryEntry = z.infer<typeof HistoryEntrySchema>;

export function loadBriefHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = z.array(HistoryEntrySchema).safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

function writeHistory(entries: HistoryEntry[]) {
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
  } catch {
    // The current brief remains usable if browser storage is unavailable.
  }
}

export function rememberBrief(brief: CreateBriefResponse) {
  if (typeof window === "undefined") return;
  const entries = loadBriefHistory();
  const existing = entries.find((entry) => entry.brief.briefId === brief.briefId);
  const merged = { ...existing?.brief, ...brief, builderToken: brief.builderToken ?? existing?.brief.builderToken, clientToken: brief.clientToken ?? existing?.brief.clientToken };
  writeHistory([{ ...existing, brief: merged, updatedAt: new Date().toISOString() }, ...entries.filter((entry) => entry.brief.briefId !== brief.briefId)]);
}

export function updateBriefHistory(id: string, patch: Partial<Pick<HistoryEntry, "review" | "approval" | "v2">>) {
  if (typeof window === "undefined") return;
  const entries = loadBriefHistory();
  const existing = entries.find((entry) => entry.brief.briefId === id);
  if (!existing) return;
  writeHistory([{ ...existing, ...patch, updatedAt: new Date().toISOString() }, ...entries.filter((entry) => entry.brief.briefId !== id)]);
}

export function removeHistoryEntry(id: string) {
  if (typeof window !== "undefined") writeHistory(loadBriefHistory().filter((entry) => entry.brief.briefId !== id));
}
