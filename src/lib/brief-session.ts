import type { BriefVersion, ScopeVersionSnapshot } from "./contract";

export interface BriefSession {
  briefId: string;
  builderToken?: string;
  clientToken?: string;
}

const SESSION_KEY = "briefready.liveSession.v1";

export function saveLiveSession(session: BriefSession): void {
  if (typeof window === "undefined") return;
  try {
    const existing = loadLiveSession();
    const merged: BriefSession =
      existing && existing.briefId === session.briefId
        ? { ...existing, ...session }
        : session;
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage errors
  }
}

export function loadLiveSession(): BriefSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BriefSession>;
    if (typeof parsed?.briefId !== "string" || !parsed.briefId) return null;
    return {
      briefId: parsed.briefId,
      builderToken:
        typeof parsed.builderToken === "string" ? parsed.builderToken : undefined,
      clientToken:
        typeof parsed.clientToken === "string" ? parsed.clientToken : undefined,
    };
  } catch {
    return null;
  }
}

export function clearLiveSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Converts Person 2's saved BriefVersion snapshot into the UI ScopeVersionSnapshot shape.
 */
export function mapBriefVersionToSnapshot(
  version: BriefVersion
): ScopeVersionSnapshot {
  const s = version.snapshot;
  return {
    version: version.versionNumber,
    status: version.status === "approved" ? "approved" : "pending_change",
    createdAt: version.createdAt,
    approvedBy: version.approvedBy,
    changeSummary: version.diffNote,
    effortNote: version.timeCostNote,
    confirmedScope: s.confirmedScope.map((text, idx) => ({
      id: `v${version.versionNumber}-cs-${idx}`,
      text,
    })),
    notIncluded: s.notIncluded,
    openDecisions: s.openDecisions,
    whoProvidesWhat: s.responsibilities.map((text, idx) => ({
      id: `v${version.versionNumber}-wpw-${idx}`,
      owner: text.toLowerCase().startsWith("client")
        ? "Client"
        : text.toLowerCase().startsWith("builder")
          ? "Builder"
          : "Team",
      text,
    })),
    whatDoneLooksLike: s.doneLooksLike,
  };
}
