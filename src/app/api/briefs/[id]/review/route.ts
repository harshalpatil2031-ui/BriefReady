import { NextRequest, NextResponse } from "next/server";
import { BriefRecordSchema, SaveReviewRequestSchema } from "@/lib/contract";
import { canAccess, getBrief, saveBuilderChoices, updateBrief } from "@/lib/store";
import { errorResponse, isConfigurationError } from "@/lib/http";
type Context = { params: Promise<{ id: string }> };
export async function PUT(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const brief = await getBrief(id);
    if (!brief) return NextResponse.json({ error: "Brief not found" }, { status: 404 });
    if (!canAccess(brief, request.headers.get("x-brief-token") ?? request.nextUrl.searchParams.get("token"), "builder")) return NextResponse.json({ error: "Invalid builder link token" }, { status: 403 });
    if (brief.versions.some((version) => version.status === "approved")) return NextResponse.json({ error: "Approved snapshots are read-only. Create a change version." }, { status: 409 });
    const parsed = SaveReviewRequestSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Invalid review", issues: parsed.error.issues }, { status: 400 });
    const safeEvidence = parsed.data.evidence.map((item) => {
      if (item.status !== "confirmed") return item;
      const source = brief.messages.find((message) => message.id === item.sourceMessageId);
      if (!source || source.role !== "client" || !item.exactQuote || !source.text.toLowerCase().includes(item.exactQuote.toLowerCase())) return { ...item, status: "unclear" as const, sourceMessageId: undefined, speakerRole: undefined };
      return item;
    });
    brief.questions = parsed.data.questions;
    brief.evidence = safeEvidence;
    brief.plans = parsed.data.plans;
    brief.selectedOptionIds = parsed.data.selectedOptionIds;
    BriefRecordSchema.parse(brief);
    await updateBrief(brief);
    await saveBuilderChoices(id, parsed.data.selectedOptionIds, { selectedPlanId: parsed.data.selectedPlanId, sharedAssumptions: parsed.data.sharedAssumptions });
    return NextResponse.json({ saved: true, questions: brief.questions, evidence: brief.evidence, plans: brief.plans });
  } catch (error) { return errorResponse(error, isConfigurationError(error) ? 503 : 500); }
}
