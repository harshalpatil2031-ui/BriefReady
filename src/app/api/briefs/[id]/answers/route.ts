import { NextRequest, NextResponse } from "next/server";
import { ClientAnswersRequestSchema } from "@/lib/contract";
import { canAccess, getBrief, replaceAnswers } from "@/lib/store";
import { errorResponse, isConfigurationError } from "@/lib/http";
import { canAnswerLatestVersion } from "@/lib/versions";
type Context = { params: Promise<{ id: string }> };
export async function PUT(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const brief = await getBrief(id);
    if (!brief) return NextResponse.json({ error: "Brief not found" }, { status: 404 });
    if (!canAccess(brief, request.headers.get("x-brief-token") ?? request.nextUrl.searchParams.get("token"), "client")) return NextResponse.json({ error: "Invalid client link token" }, { status: 403 });
    const parsed = ClientAnswersRequestSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Invalid answers", issues: parsed.error.issues }, { status: 400 });
    if (!canAnswerLatestVersion(brief.versions)) return NextResponse.json({ error: "This version is approved. Ask the builder to create a change version." }, { status: 409 });
    for (const answer of parsed.data.answers) {
      const question = brief.questions.find((item) => item.id === answer.questionId);
      if (!question) return NextResponse.json({ error: `Unknown question: ${answer.questionId}` }, { status: 400 });
      if (answer.selectedOptionId && !question.options.some((option) => option.id === answer.selectedOptionId)) return NextResponse.json({ error: `Unknown option for ${answer.questionId}` }, { status: 400 });
    }
    brief.answers = parsed.data.answers;
    await replaceAnswers(brief);
    return NextResponse.json({ saved: true, answers: brief.answers });
  } catch (error) { return errorResponse(error, isConfigurationError(error) ? 503 : 500); }
}
