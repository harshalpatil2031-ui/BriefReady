import { NextRequest, NextResponse } from "next/server";
import { canAccess, getBrief } from "@/lib/store";
import { errorResponse, isConfigurationError } from "@/lib/http";
type Context = { params: Promise<{ id: string }> };
export async function POST(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const brief = await getBrief(id);
    if (!brief) return NextResponse.json({ error: "Brief not found" }, { status: 404 });
    if (!canAccess(brief, request.headers.get("x-brief-token") ?? request.nextUrl.searchParams.get("token"), "builder")) return NextResponse.json({ error: "Invalid builder link token" }, { status: 403 });
    const origin = request.nextUrl.origin;
    return NextResponse.json({
      builderUrl: `${origin}/review?id=${encodeURIComponent(id)}&token=${encodeURIComponent(brief.builderToken)}`,
      clientUrl: `${origin}/c/${encodeURIComponent(brief.clientToken)}?id=${encodeURIComponent(id)}`,
    });
  } catch (error) { return errorResponse(error, isConfigurationError(error) ? 503 : 500); }
}
