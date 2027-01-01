"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCopy,
  Download,
  FileDiff,
  Lock,
  MinusCircle,
  PlusCircle,
  Quote,
  ScrollText,
  Trash2,
} from "lucide-react";
import type { BriefVersion, ScopeVersionSnapshot } from "@/lib/contract";
import { loadLiveSession, saveLiveSession, mapBriefVersionToSnapshot } from "@/lib/brief-session";
import {
  buildV1Snapshot,
  clearV2Draft,
  createProposedV2,
  formatVersionMarkdown,
  formatVersionWhatsApp,
  loadStoredBrief,
  loadClientApproval,
  loadReviewPayload,
  loadV2Draft,
  saveV2Draft,
} from "@/lib/demo-store";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { StatusBadge } from "./ui/status-badge";
import { cn } from "@/lib/utils";
import { WorkspaceKicker } from "./workspace-kicker";

const INITIAL_V1: ScopeVersionSnapshot = {
  version: 1, status: "approved", createdAt: "", confirmedScope: [], notIncluded: [],
  openDecisions: [], whoProvidesWhat: [], whatDoneLooksLike: [],
};

export function SummaryVersionWorkspace() {
  const [projectTitle, setProjectTitle] = useState("");
  const [mode, setMode] = useState<"demo" | "live">("demo");
  const [v1, setV1] = useState<ScopeVersionSnapshot>(INITIAL_V1);
  const [v2, setV2] = useState<ScopeVersionSnapshot | null>(null);
  const [selectedVersion, setSelectedVersion] = useState<1 | 2>(1);

  const [changeInput, setChangeInput] = useState(
    "Add online payment checkout (Razorpay)"
  );
  const [effortNoteInput, setEffortNoteInput] = useState(
    "+2–3 days manual estimate for gateway integration and test checkout"
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);
  const [liveBriefId, setLiveBriefId] = useState<string | null>(null);
  const [activeToken, setActiveToken] = useState<string | null>(null);
  const [liveVersions, setLiveVersions] = useState<BriefVersion[]>([]);
  const [isCreatingV2, setIsCreatingV2] = useState(false);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "empty" | "error">("loading");
  const [clientLink, setClientLink] = useState<string | null>(null);
  const [viewRole, setViewRole] = useState<"builder" | "client">("builder");

  useEffect(() => {
    let cancelled = false;

    async function hydrateSummary() {
      const params = new URLSearchParams(window.location.search);
      const urlId = params.get("id");
      const urlToken = params.get("token");
      const stored = loadLiveSession();
      const urlRole = params.get("role") === "client" || (!urlToken && !stored?.builderToken && stored?.clientToken) ? "client" : "builder";
      const targetId = urlId ?? stored?.briefId;
      const targetToken = urlToken ?? (targetId === stored?.briefId ? (urlRole === "client" ? stored?.clientToken : stored?.builderToken) : undefined);
      setViewRole(urlRole);

      if (targetId && targetToken) {
        try {
          const res = await fetch(
            `/api/briefs/${encodeURIComponent(targetId)}?role=${urlRole}&token=${encodeURIComponent(targetToken)}`
          );
          if (res.ok) {
            const data = await res.json();
            if (cancelled) return;
            saveLiveSession({
              briefId: data.id,
              ...(urlRole === "client" ? { clientToken: targetToken } : { builderToken: targetToken }),
            });
            setLiveBriefId(data.id);
            setActiveToken(targetToken);
            setProjectTitle(data.projectTitle);
            setMode("live");
            const clientToken = urlRole === "client" ? targetToken : stored?.briefId === data.id ? stored?.clientToken : undefined;
            if (clientToken) setClientLink(`/c/${encodeURIComponent(clientToken)}?id=${encodeURIComponent(data.id)}`);

            const versions: BriefVersion[] = Array.isArray(data.versions)
              ? data.versions
              : [];
            setLiveVersions(versions);

            const v1Record = versions.find((v) => v.versionNumber === 1 && v.status === "approved");
            const v2Record = versions.find((v) => v.versionNumber === 2);
            if (!v1Record) { setLoadState("empty"); return; }
            setV1(mapBriefVersionToSnapshot(v1Record));
            setV2(v2Record ? mapBriefVersionToSnapshot(v2Record) : null);
            setSelectedVersion(params.get("version") === "2" && v2Record ? 2 : 1);
            setLoadState("ready");
            return;
          }
        } catch {
          // Display the requested brief's load failure below.
        }
        if (!cancelled) setLoadState("error");
        return;
      }

      if (urlId || urlToken) { setLoadState("error"); return; }

      if (cancelled) return;
      const active = loadStoredBrief();
      if (!active) { setLoadState("empty"); return; }
      if (active.mode === "live" || active.builderToken) { setLoadState("error"); return; }
      const review = loadReviewPayload(active.briefId);
      const approval = loadClientApproval(active.briefId);
      if (!approval || approval.version !== 1) { setLoadState("empty"); return; }
      const snapshotV1 = buildV1Snapshot(active, review, approval);
      setProjectTitle(review?.projectTitle ?? active.projectTitle);
      setMode(active.mode);
      setV1(snapshotV1);

      setV2(loadV2Draft(active.briefId));
      setLoadState("ready");
    }

    void hydrateSummary();
    const refresh = () => { void hydrateSummary(); };
    window.addEventListener("focus", refresh);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const activeSnapshot = selectedVersion === 2 && v2 ? v2 : v1;

  const diff = useMemo(() => {
    if (!v2) return null;
    const v1ScopeTexts = new Set(v1.confirmedScope.map((i) => i.text));
    const addedScope = v2.confirmedScope.filter((i) => !v1ScopeTexts.has(i.text));
    const v2NotIncluded = new Set(v2.notIncluded);
    const removedExclusions = v1.notIncluded.filter(
      (item) => !v2NotIncluded.has(item)
    );
    const v1Owners = new Set(v1.whoProvidesWhat.map((i) => i.text));
    const addedOwners = v2.whoProvidesWhat.filter((i) => !v1Owners.has(i.text));
    return { addedScope, removedExclusions, addedOwners };
  }, [v1, v2]);

  async function handleProposeChange(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    if (changeInput.trim().length < 5) {
      setFormError("Describe the requested change in at least a few words.");
      return;
    }

    if (mode === "live" && liveBriefId && activeToken) {
      setIsCreatingV2(true);
      try {
        const res = await fetch(
          `/api/briefs/${encodeURIComponent(liveBriefId)}/versions`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-brief-token": activeToken,
            },
            body: JSON.stringify({
              requestedChanges: [changeInput.trim()],
              removeItems: [],
              timeCostNote: effortNoteInput.trim() || undefined,
            }),
          }
        );
        if (!res.ok) {
          const errData = (await res.json().catch(() => null)) as { error?: string } | null;
          setFormError(
            errData?.error ??
              `Could not create v2 draft on server (HTTP ${res.status}).`
          );
          return;
        }
        const data = (await res.json()) as { version: BriefVersion };
        setLiveVersions((prev) => [...prev, data.version]);
        setV2(mapBriefVersionToSnapshot(data.version));
        setSelectedVersion(2);
      } catch {
        setFormError("Could not reach the server to create the v2 draft.");
      } finally {
        setIsCreatingV2(false);
      }
      return;
    }

    const draft = createProposedV2(v1, changeInput, effortNoteInput);
    saveV2Draft(draft);
    setV2(draft);
    setSelectedVersion(2);
  }

  function handleApproveV2Demo() {
    if (!v2) return;
    const approvedV2: ScopeVersionSnapshot = {
      ...v2,
      status: "approved",
      approvedBy: v1.approvedBy ?? "Ananya (Sample)",
    };
    saveV2Draft(approvedV2);
    setV2(approvedV2);
  }

  function handleDiscardV2() {
    clearV2Draft();
    setV2(null);
    setSelectedVersion(1);
  }

  async function handleDownloadMarkdown() {
    let markdown = formatVersionMarkdown(projectTitle, activeSnapshot);
    const matchedLive = liveVersions.find(
      (ver) => ver.versionNumber === activeSnapshot.version
    );
    if (mode === "live" && liveBriefId && activeToken && matchedLive) {
      try {
        const res = await fetch(
          `/api/briefs/${encodeURIComponent(liveBriefId)}/versions/${encodeURIComponent(matchedLive.id)}/export?format=markdown&token=${encodeURIComponent(activeToken)}`
        );
        if (res.ok) {
          markdown = await res.text();
        }
      } catch {
        // Fall back to client formatter
      }
    }
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const slug = projectTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${slug || "briefready"}-scope-v${activeSnapshot.version}.md`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  async function handleCopyWhatsApp() {
    let text = formatVersionWhatsApp(projectTitle, activeSnapshot);
    const matchedLive = liveVersions.find(
      (ver) => ver.versionNumber === activeSnapshot.version
    );
    if (mode === "live" && liveBriefId && activeToken && matchedLive) {
      try {
        const res = await fetch(
          `/api/briefs/${encodeURIComponent(liveBriefId)}/versions/${encodeURIComponent(matchedLive.id)}/export?format=whatsapp&token=${encodeURIComponent(activeToken)}`
        );
        if (res.ok) {
          text = await res.text();
        }
      } catch {
        // Fall back to client formatter
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopiedWhatsApp(true);
      window.setTimeout(() => setCopiedWhatsApp(false), 1800);
    } catch {
      // Clipboard may be restricted in headless contexts
    }
  }

  if (loadState === "loading") return <p role="status">Loading saved summary…</p>;
  if (loadState === "error") return <div role="alert" className="space-y-3"><p>Could not load the requested summary. Check the link and try again.</p><Link href="/new" className="text-accent underline">Start a brief</Link></div>;
  if (loadState === "empty") return <div className="space-y-3"><h1 className="font-serif text-3xl">No approved summary yet</h1><p className="text-muted-foreground">The client needs to approve this brief before a read-only summary is available.</p><Link href="/review" className="text-accent underline">Back to builder review</Link></div>;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="workspace-hero space-y-3">
        <WorkspaceKicker icon={ScrollText}>Brief workspace · 04</WorkspaceKicker>
        <Link
          href="/review"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to builder review
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
                Approved summary &amp; versions
              </h1>
              <Badge variant={mode === "demo" ? "warning" : "accent"}>
                {mode === "demo" ? "Demo mode · Local snapshot" : "Saved snapshot"}
              </Badge>
            </div>
            <p className="text-sm sm:text-base text-muted-foreground">
              {projectTitle}. Export the selected version or propose a change in
              v2 while v1 stays locked and unchanged.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDownloadMarkdown}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download v{activeSnapshot.version} (.md)
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => void handleCopyWhatsApp()}
            >
              <ClipboardCopy className="h-3.5 w-3.5" aria-hidden="true" />
              {copiedWhatsApp
                ? `Copied v${activeSnapshot.version}!`
                : `Copy WhatsApp Summary (v${activeSnapshot.version})`}
            </Button>
          </div>
        </div>

        {/* Version switcher */}
        <div
          className="flex flex-wrap items-center gap-2 pt-1"
          role="tablist"
          aria-label="Select scope version"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedVersion === 1}
            onClick={() => setSelectedVersion(1)}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors",
              selectedVersion === 1
                ? "border-accent bg-accent-soft text-foreground"
                : "border-border bg-surface text-muted-foreground hover:text-foreground"
            )}
          >
            <Lock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>v1 · Approved (read-only)</span>
          </button>

          {v2 && (
            <button
              type="button"
              role="tab"
              aria-selected={selectedVersion === 2}
              onClick={() => setSelectedVersion(2)}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors",
                selectedVersion === 2
                  ? "border-accent bg-accent-soft text-foreground"
                  : "border-border bg-surface text-muted-foreground hover:text-foreground"
              )}
            >
              <FileDiff className="h-3.5 w-3.5 text-unclear-text" aria-hidden="true" />
              <span>
                v2 · {v2.status === "approved" ? "Approved" : "Pending change"}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Selected version summary — five required sections */}
      <section
        aria-label={`Scope version ${activeSnapshot.version} summary`}
        className="rounded-2xl border border-border-strong bg-surface overflow-hidden shadow-[0_1px_3px_rgba(20,22,25,0.04)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-muted/60 px-5 py-4">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-foreground">
                Scope v{activeSnapshot.version}
              </h2>
              {activeSnapshot.status === "approved" ? (
                <StatusBadge status="confirmed" />
              ) : (
                <Badge variant="warning">Pending client approval</Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {activeSnapshot.status === "approved"
                ? `Read-only record approved by ${activeSnapshot.approvedBy ?? "Client"} (typed name, not a legal e-signature).`
                : `Draft change awaiting approval. v1 stays locked and unchanged.`}
            </p>
          </div>
          {activeSnapshot.effortNote && (
            <Badge variant="mono">{activeSnapshot.effortNote}</Badge>
          )}
        </div>

        <div className="divide-y divide-border p-5 sm:p-6 space-y-6">
          {/* 1. Confirmed Scope */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              1. Confirmed Scope
            </h3>
            <ul className="space-y-2.5">
              {activeSnapshot.confirmedScope.map((item) => (
                <li
                  key={item.id}
                  className="rounded-lg border border-border bg-background p-3 space-y-1.5"
                >
                  <p className="text-sm text-foreground flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>{item.text}</span>
                  </p>
                  {item.quote && (
                    <blockquote className="ml-6 border-l-2 border-confirmed-border pl-2.5 font-mono text-[11px] text-muted-foreground flex items-start gap-1.5">
                      <Quote className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>“{item.quote}”</span>
                    </blockquote>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* 2. Not Included in v1 */}
          <div className="pt-6 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              2. Not Included in v1
            </h3>
            <ul className="grid gap-2 sm:grid-cols-2">
              {activeSnapshot.notIncluded.map((item) => (
                <li
                  key={item}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-xs sm:text-sm text-muted-foreground"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* 3. Open Decisions */}
          <div className="pt-6 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              3. Open Decisions
            </h3>
            <ul className="space-y-2">
              {activeSnapshot.openDecisions.map((item) => (
                <li
                  key={item}
                  className="rounded-lg border border-unclear-border bg-unclear-bg/50 px-3 py-2 text-xs sm:text-sm text-unclear-text"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* 4. Who Provides What */}
          <div className="pt-6 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              4. Who Provides What
            </h3>
            <ul className="grid gap-2 sm:grid-cols-2">
              {activeSnapshot.whoProvidesWhat.map((item) => (
                <li
                  key={item.id}
                  className="rounded-lg border border-border bg-background p-3 text-xs sm:text-sm"
                >
                  <Badge variant="mono" className="mb-1.5">
                    {item.owner ?? "Team"}
                  </Badge>
                  <p className="text-foreground">{item.text}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* 5. What Done Looks Like */}
          <div className="pt-6 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              5. What Done Looks Like
            </h3>
            <ul className="space-y-2">
              {activeSnapshot.whatDoneLooksLike.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs sm:text-sm text-foreground"
                >
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Change request form + side-by-side v1/v2 comparison */}
      {viewRole === "builder" && <section aria-labelledby="changes-heading" className="space-y-5">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
            Version changes
          </p>
          <h2
            id="changes-heading"
            className="mt-1 font-serif text-2xl tracking-tight text-foreground sm:text-3xl"
          >
            Propose a change in v2 (v1 stays locked)
          </h2>
        </div>

        {mode === "live" && v2 ? (
          <Card><CardContent className="space-y-3 p-5">
            <p>Version 2 is {v2.status === "approved" ? "approved" : "awaiting client approval"}.</p>
            {v2.status !== "approved" && clientLink && <Link href={clientLink} className="text-accent underline">Open client approval for v2</Link>}
            {v2.status !== "approved" && !clientLink && <p className="text-sm text-muted-foreground">Open the original client link to approve this change.</p>}
          </CardContent></Card>
        ) : <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">New change request</CardTitle>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Add a new client request and your manual time/cost note. Automatic
              price estimates are intentionally excluded.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleProposeChange} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="change-summary"
                    className="block text-xs font-medium text-foreground"
                  >
                    Requested change
                  </label>
                  <input
                    id="change-summary"
                    type="text"
                    value={changeInput}
                    onChange={(e) => setChangeInput(e.target.value)}
                    placeholder="e.g., Add online payment checkout (Razorpay)"
                    className="flex h-10 w-full rounded-lg border border-border-strong bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="effort-note"
                    className="block text-xs font-medium text-foreground"
                  >
                    Builder&apos;s manual time/cost note
                  </label>
                  <input
                    id="effort-note"
                    type="text"
                    value={effortNoteInput}
                    onChange={(e) => setEffortNoteInput(e.target.value)}
                    placeholder="e.g., +2–3 days for gateway setup & testing"
                    className="flex h-10 w-full rounded-lg border border-border-strong bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring"
                  />
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-xs text-missing-text">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={isCreatingV2}>
                  <FileDiff className="h-4 w-4" aria-hidden="true" />
                  {isCreatingV2
                    ? "Creating v2 draft…"
                    : v2
                      ? "Update v2 draft diff"
                      : "Create v2 draft"}
                </Button>
                {v2 && mode === "demo" && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleDiscardV2}
                    className="text-missing-text hover:bg-missing-bg"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Discard v2 draft
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>}

        {/* Side-by-side v1 / v2 diff (stacks on mobile) */}
        {v2 && diff && (
          <div className="grid gap-4 lg:grid-cols-2">
            {/* v1 column */}
            <Card className="bg-surface-muted/40">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Lock className="h-4 w-4 text-accent" aria-hidden="true" />
                    v1 · Approved (read-only)
                  </CardTitle>
                  <StatusBadge status="confirmed" />
                </div>
                <p className="text-xs text-muted-foreground">
                  Original snapshot remains completely unchanged.
                </p>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div>
                  <p className="font-semibold text-foreground mb-1">
                    Confirmed items ({v1.confirmedScope.length})
                  </p>
                  <ul className="space-y-1 text-muted-foreground">
                    {v1.confirmedScope.map((item) => (
                      <li key={item.id}>• {item.text}</li>
                    ))}
                  </ul>
                </div>
                {diff.removedExclusions.length > 0 && (
                  <div className="rounded-lg border border-missing-border bg-missing-bg/60 p-2.5">
                    <p className="font-semibold text-missing-text mb-1">
                      Was excluded in v1
                    </p>
                    <ul className="space-y-1 text-missing-text">
                      {diff.removedExclusions.map((item) => (
                        <li key={item} className="flex items-center gap-1.5">
                          <MinusCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* v2 column */}
            <Card
              className={cn(
                v2.status === "approved"
                  ? "border-confirmed-border bg-confirmed-bg/30"
                  : "border-unclear-border bg-unclear-bg/25"
              )}
            >
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="text-base">
                    v2 · {v2.status === "approved" ? "Approved" : "Pending change"}
                  </CardTitle>
                  {v2.status === "approved" ? (
                    <StatusBadge status="confirmed" />
                  ) : (
                    <Badge variant="warning">Pending approval</Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Builder note: <strong className="text-foreground">{v2.effortNote}</strong>
                </p>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="rounded-lg border border-confirmed-border bg-confirmed-bg/70 p-2.5">
                  <p className="font-semibold text-confirmed-text mb-1">
                    Added in v2
                  </p>
                  <ul className="space-y-1 text-confirmed-text">
                    {diff.addedScope.map((item) => (
                      <li key={item.id} className="flex items-center gap-1.5">
                        <PlusCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{item.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {diff.addedOwners.length > 0 && (
                  <div className="rounded-lg border border-border bg-surface p-2.5">
                    <p className="font-semibold text-foreground mb-1">
                      Added responsibility
                    </p>
                    <ul className="space-y-1 text-muted-foreground">
                      {diff.addedOwners.map((item) => (
                        <li key={item.id}>
                          + <strong>{item.owner}:</strong> {item.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {v2.status !== "approved" && mode === "demo" && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleApproveV2Demo}
                    className="w-full sm:w-auto"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Approve v2 (demo)
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </section>}
    </div>
  );
}
