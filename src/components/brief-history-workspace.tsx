"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, FileText, History, Plus } from "lucide-react";
import { loadBriefHistory, rememberBrief, type HistoryEntry } from "@/lib/brief-history";
import { clearLiveSession, loadLiveSession, saveLiveSession } from "@/lib/brief-session";
import { loadStoredBrief, restoreHistoryEntry } from "@/lib/demo-store";
import { WorkspaceKicker } from "./workspace-kicker";
import { buttonVariants } from "./ui/button";

type BriefStatus = "Draft" | "In review" | "Approved" | "Status unavailable";

function savedStatus(entry: HistoryEntry): BriefStatus {
  if (entry.approval) return "Approved";
  if (entry.review) return "In review";
  return "Draft";
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unknown date" : date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export function BriefHistoryWorkspace() {
  const router = useRouter();
  const [entries, setEntries] = useState<HistoryEntry[] | null>(null);
  const [statuses, setStatuses] = useState<Record<string, BriefStatus>>({});

  useEffect(() => {
    let cancelled = false;
    async function refresh() {
      const active = loadStoredBrief();
      const session = loadLiveSession();
      if (active && !loadBriefHistory().some((entry) => entry.brief.briefId === active.briefId)) {
        rememberBrief({ ...active, builderToken: active.builderToken ?? (session?.briefId === active.briefId ? session.builderToken : undefined) });
      }
      const current = loadBriefHistory();
      setEntries(current);
      const results = await Promise.all(current.map(async (entry): Promise<[string, BriefStatus]> => {
        const { brief } = entry;
        if (!brief.builderToken) return [brief.briefId, savedStatus(entry)];
        try {
          const response = await fetch(`/api/briefs/${encodeURIComponent(brief.briefId)}?role=builder`, {
            headers: { "x-brief-token": brief.builderToken }, cache: "no-store",
          });
          if (!response.ok) return [brief.briefId, "Status unavailable"];
          const data = await response.json();
          const versions = Array.isArray(data.versions) ? data.versions : [];
          const status = versions.some((version: { status?: string }) => version.status === "approved")
            ? "Approved" : data.selectedPlanId ? "In review" : "Draft";
          return [brief.briefId, status];
        } catch {
          return [brief.briefId, "Status unavailable"];
        }
      }));
      if (!cancelled) setStatuses(Object.fromEntries(results));
    }
    void refresh();
    const onRefresh = () => { void refresh(); };
    window.addEventListener("storage", onRefresh);
    window.addEventListener("focus", onRefresh);
    return () => {
      cancelled = true;
      window.removeEventListener("storage", onRefresh);
      window.removeEventListener("focus", onRefresh);
    };
  }, []);

  function openEntry(entry: HistoryEntry, destination: "review" | "summary") {
    restoreHistoryEntry(entry);
    const { brief } = entry;
    if (brief.builderToken) {
      saveLiveSession({ briefId: brief.briefId, builderToken: brief.builderToken, clientToken: brief.clientToken });
      router.push(`/${destination}?id=${encodeURIComponent(brief.briefId)}&token=${encodeURIComponent(brief.builderToken)}`);
    } else {
      clearLiveSession();
      router.push(`/${destination}`);
    }
  }

  return (
    <div className="space-y-7">
      <section className="workspace-hero space-y-3">
        <WorkspaceKicker icon={History}>Your workspace</WorkspaceKicker>
        <h1 className="font-serif text-3xl text-foreground sm:text-4xl">Brief history</h1>
        <p className="text-sm text-muted-foreground sm:text-base">Return to briefs created in this browser and pick up their review or approved summary.</p>
      </section>
      {entries === null ? <p role="status" className="text-muted-foreground">Loading history…</p> : entries.length === 0 ? (
        <section className="glass-panel rounded-2xl p-8 text-center space-y-4">
          <History className="mx-auto h-8 w-8 text-accent" aria-hidden="true" />
          <h2 className="font-serif text-2xl">No briefs in your history yet</h2>
          <p className="text-sm text-muted-foreground">Your created briefs will appear here automatically.</p>
          <Link href="/new" className={buttonVariants()}>Start a brief <Plus size={16} aria-hidden="true" /></Link>
        </section>
      ) : (
        <section aria-label="Saved briefs" className="grid gap-4 md:grid-cols-2">
          {entries.map((entry) => {
            const { brief } = entry;
            const status = statuses[brief.briefId] ?? savedStatus(entry);
            return (
              <article key={brief.briefId} className="glass-panel rounded-2xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <span className="workspace-kicker-icon text-accent"><FileText size={16} aria-hidden="true" /></span>
                  <span className="rounded-full border border-accent/25 bg-accent-soft px-3 py-1 text-xs font-semibold text-foreground">{status}</span>
                </div>
                <div className="space-y-1">
                  <h2 className="break-words font-serif text-2xl text-foreground">{brief.projectTitle}</h2>
                  <p className="text-sm text-muted-foreground">Created {formatDate(brief.createdAt)} · {brief.builderToken ? "Saved brief" : "Local demo"}</p>
                  <p className="text-xs text-muted-foreground">Last activity {formatDate(entry.updatedAt)}</p>
                </div>
                <div className="flex flex-wrap gap-2 border-t border-white/10 pt-4">
                  <button type="button" onClick={() => openEntry(entry, "review")} className={buttonVariants({ variant: "outline", size: "sm" })}>Open review <ArrowUpRight size={14} aria-hidden="true" /></button>
                  {status === "Approved" && <button type="button" onClick={() => openEntry(entry, "summary")} className={buttonVariants({ variant: "default", size: "sm" })}>Open summary <ArrowUpRight size={14} aria-hidden="true" /></button>}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
