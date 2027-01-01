import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { ApprovalSchema, type ScopeSections } from "@/lib/contract";
import { deriveNotIncluded } from "@/lib/analysis";
import { approveVersion } from "@/lib/versions";
import { canAccess, getBrief, insertVersion, replaceVersion } from "@/lib/store";
import { errorResponse, isConfigurationError } from "@/lib/http";
type Context = { params: Promise<{ id: string }> };
export async function POST(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const brief = await getBrief(id);
    if (!brief) return NextResponse.json({ error: "Brief not found" }, { status: 404 });
    if (!canAccess(brief, request.headers.get("x-brief-token") ?? request.nextUrl.searchParams.get("token"), "client")) return NextResponse.json({ error: "Invalid client link token" }, { status: 403 });
    const parsed = ApprovalSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "A typed name and explicit approval are required", issues: parsed.error.issues }, { status: 400 });
    const existing = brief.versions.at(-1);
    if (parsed.data.versionId && existing?.id !== parsed.data.versionId) return NextResponse.json({ error: "This version has changed. Reload the latest scope before approving." }, { status: 409 });
    if (existing?.status === "approved") return NextResponse.json({ error: "This version is already approved" }, { status: 409 });
    const confirmedScope = brief.evidence.filter((item) => item.status === "confirmed").map((item) => item.summary);
    const selectedOptionIds = brief.answers.flatMap((answer) => answer.selectedOptionId ? [answer.selectedOptionId] : []);
    for (const question of brief.questions) {
      const answer = brief.answers.find((item) => item.questionId === question.id);
      if (!answer || answer.decideLater || answer.meaningCorrection) continue;
      const option = question.options.find((item) => item.id === answer.selectedOptionId);
      if (option) confirmedScope.push(`${question.prompt} ${option.label}`);
      else if (answer.freeText) confirmedScope.push(`${question.prompt} ${answer.freeText}`);
    }
    const notIncluded = deriveNotIncluded(brief.questions, selectedOptionIds);
    const openDecisions = brief.questions.filter((question) => {
      const answer = brief.answers.find((item) => item.questionId === question.id);
      return !answer || answer.decideLater || (!answer.selectedOptionId && !answer.freeText);
    }).map((item) => item.prompt);
    const responsibilities = confirmedScope.filter((item) => /\b(client|builder|team)\b/i.test(item) && /\b(provides?|supplies|owns|handles|responsible)\b/i.test(item));
    const uniqueScope = [...new Set(confirmedScope)];
    const snapshot: ScopeSections = { confirmedScope: uniqueScope, notIncluded: [...new Set(notIncluded)], openDecisions, responsibilities, doneLooksLike: uniqueScope.map((item) => `Verify: ${item}`) };
    // A pending version already contains the builder's requested changes and diff.
    // Approval must lock that exact snapshot instead of rebuilding it from v1 data.
    const version = existing?.status === "pending"
      ? approveVersion(existing, parsed.data.typedName)
      : existing
        ? approveVersion({ ...existing, snapshot, questions: brief.questions }, parsed.data.typedName)
        : approveVersion({ id: randomUUID(), briefId: id, versionNumber: 1, status: "draft", snapshot, questions: brief.questions, createdAt: new Date().toISOString() }, parsed.data.typedName);
    if (existing) { await replaceVersion(brief, version); brief.versions[brief.versions.length - 1] = version; } else await insertVersion(brief, version);
    return NextResponse.json({ approved: true, version });
  } catch (error) { return errorResponse(error, isConfigurationError(error) ? 503 : 500); }
}
