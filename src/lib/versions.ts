import { type BriefVersion, type ScopeSections } from "./contract";

export function createChangeDraft(input: {
  briefId: string;
  versionId: string;
  nextVersionNumber: number;
  previous: BriefVersion;
  requestedChanges: string[];
  removeItems?: string[];
  timeCostNote?: string;
  now?: string;
}): { version: BriefVersion; additions: string[]; removals: string[] } {
  const removals = input.previous.snapshot.confirmedScope.filter((item) => (input.removeItems ?? []).some((remove) => item.toLowerCase().includes(remove.toLowerCase())));
  const additions = input.requestedChanges.filter((change) => !input.previous.snapshot.confirmedScope.some((item) => item.toLowerCase().includes(change.toLowerCase())));
  const snapshot: ScopeSections = {
    ...input.previous.snapshot,
    confirmedScope: [...new Set([...input.previous.snapshot.confirmedScope.filter((item) => !removals.includes(item)), ...additions])],
    notIncluded: [...new Set([...input.previous.snapshot.notIncluded.filter((item) => !additions.includes(item)), ...removals])],
  };
  return {
    additions,
    removals,
    version: {
      id: input.versionId,
      briefId: input.briefId,
      versionNumber: input.nextVersionNumber,
      status: "pending",
      snapshot,
      questions: input.previous.questions,
      diffNote: "Added: " + (additions.join("; ") || "No new scope") + (removals.length ? " · Removed: " + removals.join("; ") : ""),
      timeCostNote: input.timeCostNote,
      createdAt: input.now ?? new Date().toISOString(),
    },
  };
}

export function approveVersion(version: BriefVersion, typedName: string, now = new Date().toISOString()): BriefVersion {
  if (version.status === "approved") throw new Error("Approved versions are immutable");
  return { ...version, status: "approved", approvedAt: now, approvedBy: typedName.trim() };
}

export function canAnswerLatestVersion(versions: BriefVersion[]) {
  return versions.at(-1)?.status !== "approved";
}

function section(title: string, lines: string[]) {
  return "## " + title + "\n" + (lines.length ? lines.map((line) => "- " + line).join("\n") : "- None recorded");
}

export function renderVersionExport(title: string, version: BriefVersion, format: "markdown" | "whatsapp") {
  const s = version.snapshot;
  const markdown = [
    "# " + title + " · v" + version.versionNumber,
    section("Confirmed Scope", s.confirmedScope),
    section("Not Included in v" + version.versionNumber, s.notIncluded),
    section("Open Decisions", s.openDecisions),
    section("Who Provides What", s.responsibilities),
    section("What Done Looks Like", s.doneLooksLike),
    version.timeCostNote ? "## Builder time/cost note\n" + version.timeCostNote : "",
  ].filter(Boolean).join("\n\n");
  return format === "whatsapp" ? markdown.replace(/^## /gm, "* ").replace(/\n- /g, "\n• ") : markdown;
}
