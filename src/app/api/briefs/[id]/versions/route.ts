import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { ChangeRequestSchema } from "@/lib/contract";
import { canAccess, getBrief, insertVersion } from "@/lib/store";
import { createChangeDraft } from "@/lib/versions";
import { errorResponse, isConfigurationError } from "@/lib/http";
type Context = { params: Promise<{ id: string }> };
export async function GET(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const brief = await getBrief(id);
    if (!brief) return NextResponse.json({ error: "Brief not found" }, { status: 404 });
    const token = request.headers.get("x-brief-token") ?? request.nextUrl.searchParams.get("token");
    if (!canAccess(brief, token, "builder") && !canAccess(brief, token, "client")) return NextResponse.json({ error: "Invalid link token" }, { status: 403 });
    return NextResponse.json({ versions: brief.versions });
  } catch (error) { return errorResponse(error, isConfigurationError(error) ? 503 : 500); }
}
export async function POST(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const brief = await getBrief(id);
    if (!brief) return NextResponse.json({ error: "Brief not found" }, { status: 404 });
    if (!canAccess(brief, request.headers.get("x-brief-token") ?? request.nextUrl.searchParams.get("token"), "builder")) return NextResponse.json({ error: "Invalid builder link token" }, { status: 403 });
    const previous = [...brief.versions].reverse().find((version) => version.status === "approved");
    if (!previous) return NextResponse.json({ error: "Approve v1 before creating a change version" }, { status: 409 });
    const parsed = ChangeRequestSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Invalid change request", issues: parsed.error.issues }, { status: 400 });
    const { version, additions, removals } = createChangeDraft({ briefId: id, versionId: randomUUID(), nextVersionNumber: Math.max(...brief.versions.map((item) => item.versionNumber), 0) + 1, previous, requestedChanges: parsed.data.requestedChanges, removeItems: parsed.data.removeItems, timeCostNote: parsed.data.timeCostNote });
    await insertVersion(brief, version);
    return NextResponse.json({ version, additions, removals });
  } catch (error) { return errorResponse(error, isConfigurationError(error) ? 503 : 500); }
}
