import { NextResponse } from "next/server";
export function errorResponse(error: unknown, status = 500) {
  const message = error instanceof Error ? error.message : "Unexpected server error";
  return NextResponse.json({ error: message }, { status });
}
export function isConfigurationError(error: unknown) {
  return error instanceof Error && error.message.includes("Supabase is not configured");
}
