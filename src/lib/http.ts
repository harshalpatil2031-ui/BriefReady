import { NextResponse } from "next/server";

export function errorResponse(error: unknown, status = 500) {
  let message = "Unexpected server error";
  if (error instanceof Error) {
    message = error.message;
  } else if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
    const details = "details" in error && typeof error.details === "string" && error.details ? ` (${error.details})` : "";
    message = `${error.message}${details}`;
  }
  console.error("[BriefReady API error]", status, error);
  return NextResponse.json({ error: message }, { status });
}

export function isConfigurationError(error: unknown) {
  return error instanceof Error && error.message.includes("Supabase is not configured");
}
