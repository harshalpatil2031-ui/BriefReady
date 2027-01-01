import { NextRequest, NextResponse } from "next/server";
import { canAccess, getBrief } from "@/lib/store";
import { renderVersionExport } from "@/lib/versions";
import { errorResponse, isConfigurationError } from "@/lib/http";
type Context = { params: Promise<{ id: string; versionId: string }> };
export async function GET(request: NextRequest, { params }: Context) {
  try {
    const { id, versionId } = await params;
    const brief = await getBrief(id);
    if (!brief) return NextResponse.json({ error: "Brief not found" }, { status: 404 });
    const token = request.headers.get("x-brief-token") ?? request.nextUrl.searchParams.get("token");
    if (!canAccess(brief, token, "builder") && !canAccess(brief, token, "client")) return NextResponse.json({ error: "Invalid link token" }, { status: 403 });
    const version = brief.versions.find((item) => item.id === versionId);
    if (!version) return NextResponse.json({ error: "Version not found" }, { status: 404 });
    const format = request.nextUrl.searchParams.get("format") === "whatsapp" ? "whatsapp" : "markdown";
    const body = renderVersionExport(brief.projectTitle, version, format);
    return new NextResponse(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Content-Disposition": "attachment; filename=brief-v" + version.versionNumber + (format === "whatsapp" ? ".txt" : ".md") } });
  } catch (error) { return errorResponse(error, isConfigurationError(error) ? 503 : 500); }
}
