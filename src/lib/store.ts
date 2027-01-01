import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import { BriefRecordSchema, type BriefRecord } from "./contract";

let client: SupabaseClient | undefined;
function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  client ??= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

const randomToken = () => randomBytes(32).toString("base64url");

export async function createBrief(record: Omit<BriefRecord, "id" | "builderToken" | "clientToken">) {
  const id = randomBytes(16).toString("hex");
  const full: BriefRecord = { ...record, id, builderToken: randomToken(), clientToken: randomToken() };
  const { error } = await db().from("briefs").insert({ id, project_title: full.projectTitle, raw_text: full.rawText, input_mode: full.inputMode, messages: full.messages, evidence: full.evidence, vague_words: full.vagueWords, plans: full.plans, questions: full.questions, answers: [], builder_token: full.builderToken, client_token: full.clientToken, created_at: full.createdAt });
  if (error) throw error;
  if (full.evidence.length) {
    const { error: evidenceError } = await db().from("source_evidence").insert(full.evidence.map((item) => ({ brief_id: id, evidence_id: item.id, payload: item })));
    if (evidenceError) throw evidenceError;
  }
  return full;
}

export async function getBrief(id: string): Promise<BriefRecord | null> {
  const database = db();
  const [{ data, error }, { data: versions, error: versionError }, { data: choices, error: choiceError }] = await Promise.all([
    database.from("briefs").select("*").eq("id", id).maybeSingle(),
    database.from("brief_versions").select("payload").eq("brief_id", id).order("version_number", { ascending: true }),
    database.from("review_choices").select("choices").eq("brief_id", id).maybeSingle(),
  ]);
  if (error) throw error;
  if (!data) return null;
  if (versionError) throw versionError;
  if (choiceError) throw choiceError;
  const savedChoices = choices?.choices && typeof choices.choices === "object" ? choices.choices as Record<string, unknown> : {};
  return BriefRecordSchema.parse({ id: data.id, projectTitle: data.project_title, rawText: data.raw_text, inputMode: data.input_mode, messages: data.messages, evidence: data.evidence, vagueWords: data.vague_words, plans: data.plans, questions: data.questions, answers: data.answers ?? [], selectedOptionIds: Array.isArray(savedChoices.builderSelectedOptionIds) ? savedChoices.builderSelectedOptionIds : [], selectedPlanId: savedChoices.selectedPlanId, sharedAssumptions: savedChoices.sharedAssumptions, versions: (versions ?? []).map((row) => row.payload), builderToken: data.builder_token, clientToken: data.client_token, createdAt: new Date(data.created_at).toISOString() });
}

export function canAccess(record: BriefRecord, token: string | null | undefined, role: "builder" | "client") {
  return Boolean(token && (role === "builder" ? token === record.builderToken : token === record.clientToken));
}

export async function updateBrief(record: BriefRecord) {
  const { error } = await db().from("briefs").update({ project_title: record.projectTitle, raw_text: record.rawText, input_mode: record.inputMode, messages: record.messages, evidence: record.evidence, vague_words: record.vagueWords, plans: record.plans, questions: record.questions, answers: record.answers }).eq("id", record.id);
  if (error) throw error;
  const { error: deleteError } = await db().from("source_evidence").delete().eq("brief_id", record.id);
  if (deleteError) throw deleteError;
  if (record.evidence.length) {
    const { error: evidenceError } = await db().from("source_evidence").insert(record.evidence.map((item) => ({ brief_id: record.id, evidence_id: item.id, payload: item })));
    if (evidenceError) throw evidenceError;
  }
}

export async function insertVersion(record: BriefRecord, version: BriefRecord["versions"][number]) {
  const { error } = await db().from("brief_versions").insert({ id: version.id, brief_id: record.id, version_number: version.versionNumber, status: version.status, payload: version, created_at: version.createdAt, approved_at: version.approvedAt ?? null });
  if (error) throw error;
  record.versions.push(version);
}

export async function replaceVersion(record: BriefRecord, version: BriefRecord["versions"][number]) {
  const { error } = await db().from("brief_versions").update({ status: version.status, payload: version, approved_at: version.approvedAt ?? null }).eq("brief_id", record.id).eq("id", version.id);
  if (error) throw error;
}

export async function replaceAnswers(record: BriefRecord) {
  const { error } = await db().from("briefs").update({ answers: record.answers }).eq("id", record.id);
  if (error) throw error;
  const { data } = await db().from("review_choices").select("choices").eq("brief_id", record.id).maybeSingle();
  const prior = data?.choices && typeof data.choices === "object" ? data.choices as Record<string, unknown> : {};
  const { error: choiceError } = await db().from("review_choices").upsert({ brief_id: record.id, choices: { ...prior, answers: record.answers }, updated_at: new Date().toISOString() });
  if (choiceError) throw choiceError;
}

export async function saveBuilderChoices(id: string, selectedOptionIds: string[], review?: Pick<BriefRecord, "selectedPlanId" | "sharedAssumptions">) {
  const { data } = await db().from("review_choices").select("choices").eq("brief_id", id).maybeSingle();
  const prior = data?.choices && typeof data.choices === "object" ? data.choices as Record<string, unknown> : {};
  const { error } = await db().from("review_choices").upsert({ brief_id: id, choices: { ...prior, builderSelectedOptionIds: selectedOptionIds, ...review }, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export async function deleteBrief(id: string) {
  const { error } = await db().from("briefs").delete().eq("id", id);
  if (error) throw error;
}
