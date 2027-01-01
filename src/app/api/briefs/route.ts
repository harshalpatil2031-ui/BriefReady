import { NextRequest, NextResponse } from "next/server";
import { CreateBriefRequestSchema } from "@/lib/contract";
import { analyzeRequest, toResponse } from "@/lib/analysis";
import { createBrief } from "@/lib/store";
import { errorResponse, isConfigurationError } from "@/lib/http";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const parsed = CreateBriefRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid brief request", issues: parsed.error.issues }, { status: 400 });
  try {
    const input = parsed.data;
    const result = await analyzeRequest({ rawText: input.rawText, inputMode: input.inputMode, projectTitle: input.projectTitle, forceDemo: input.useDemoMode });
    const title = input.projectTitle || "Untitled client brief";
    const createdAt = new Date().toISOString();
    const record = await createBrief({ projectTitle: title, rawText: input.rawText, inputMode: input.inputMode, messages: result.messages, evidence: result.evidence, vagueWords: result.vagueWords, plans: result.plans, questions: result.questions, answers: [], selectedOptionIds: [], versions: [], createdAt });
    const response = toResponse(record.id, title, result);
    return NextResponse.json({ ...response, builderToken: record.builderToken, clientToken: record.clientToken, latencyMs: result.latencyMs });
  } catch (error) {
    return errorResponse(error, isConfigurationError(error) ? 503 : 500);
  }
}
