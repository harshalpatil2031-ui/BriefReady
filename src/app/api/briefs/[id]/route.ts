import { NextRequest, NextResponse } from "next/server";
import { canAccess, deleteBrief, getBrief } from "@/lib/store";
import { errorResponse, isConfigurationError } from "@/lib/http";

type Context = { params: Promise<{ id: string }> };
function credentials(request: NextRequest) { return request.headers.get("x-brief-token") ?? request.nextUrl.searchParams.get("token"); }

export async function GET(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const role = request.nextUrl.searchParams.get("role") === "client" ? "client" : "builder";
    const brief = await getBrief(id);
    if (!brief) return NextResponse.json({ error: "Brief not found" }, { status: 404 });
    if (!canAccess(brief, credentials(request), role)) return NextResponse.json({ error: "Invalid or missing link token" }, { status: 403 });
    return NextResponse.json({ ...brief, builderToken: undefined, clientToken: undefined, rawText: role === "builder" ? brief.rawText : undefined });
  } catch (error) { return errorResponse(error, isConfigurationError(error) ? 503 : 500); }
}

export async function DELETE(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const brief = await getBrief(id);
    if (!brief) return NextResponse.json({ error: "Brief not found" }, { status: 404 });
    if (!canAccess(brief, credentials(request), "builder")) return NextResponse.json({ error: "Invalid builder link token" }, { status: 403 });
    await deleteBrief(id);
    return NextResponse.json({ deleted: true });
  } catch (error) { return errorResponse(error, isConfigurationError(error) ? 503 : 500); }
}
