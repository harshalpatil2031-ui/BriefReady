"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  EyeOff,
  Plus,
  Quote,
  ScanText,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  EFFORT_LABEL_TEXT,
  type BuilderReviewPayload,
  type CreateBriefResponse,
  type EffortLabel,
  type ReviewQuestion,
  type SharedAssumption,
} from "@/lib/contract";
import {
  deriveExcludedInV1,
  loadStoredBrief,
  loadReviewPayload,
  saveActiveBrief,
  saveReviewPayload,
} from "@/lib/demo-store";
import { loadLiveSession, saveLiveSession } from "@/lib/brief-session";
import { getBriefAssumptions } from "@/lib/brief-view";
import { clientBriefPath } from "@/lib/brief-links";
import { Button, buttonVariants } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { StatusBadge } from "./ui/status-badge";
import { cn } from "@/lib/utils";
import { WorkspaceKicker } from "./workspace-kicker";

const EFFORT_CYCLE: EffortLabel[] = ["fastest", "standard", "adds_time_cost"];
const EMPTY_BRIEF: CreateBriefResponse = {
  briefId: "", projectTitle: "", mode: "live", createdAt: "",
  messages: [], vagueWords: [], evidence: [], plans: [], questions: [],
};

function normalizeRanks(questions: ReviewQuestion[]): ReviewQuestion[] {
  return questions.map((q, index) => ({ ...q, rank: index + 1 }));
}

export function BuilderReviewWorkspace() {
  const [hydrated, setHydrated] = useState(false);
  const [isEmpty, setIsEmpty] = useState(false);
  const [brief, setBrief] = useState<CreateBriefResponse>(EMPTY_BRIEF);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [questions, setQuestions] = useState<ReviewQuestion[]>([]);
  const [sharedAssumptions, setSharedAssumptions] = useState<SharedAssumption[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [expandedQuotes, setExpandedQuotes] = useState<Record<string, boolean>>({});
  const [savedPayload, setSavedPayload] = useState<BuilderReviewPayload | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [builderToken, setBuilderToken] = useState<string | null>(null);
  const [clientShareUrl, setClientShareUrl] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function hydrateReview() {
      const params = new URLSearchParams(window.location.search);
      const urlId = params.get("id");
      const urlToken = params.get("token");
      const storedSession = loadLiveSession();
      const targetId = urlId ?? storedSession?.briefId;
      const targetToken = urlToken ?? (targetId === storedSession?.briefId ? storedSession?.builderToken : undefined);

      if ((urlId || urlToken) && (!targetId || !targetToken)) {
        setLoadError("This review link is incomplete. Open the full builder link or start a new brief.");
        setHydrated(true);
        return;
      }

      if (storedSession && !targetToken) {
        setLoadError("This browser has a client view open. Use the builder link to open its review.");
        setHydrated(true);
        return;
      }

      if (targetId && targetToken) {
        try {
          const res = await fetch(
            `/api/briefs/${encodeURIComponent(targetId)}?role=builder&token=${encodeURIComponent(targetToken)}`
          );
          if (res.ok) {
            const data = await res.json();
            if (cancelled) return;
            const liveBrief: CreateBriefResponse = {
              briefId: data.id,
              builderToken: targetToken,
              projectTitle: data.projectTitle,
              mode: loadStoredBrief()?.briefId === data.id ? loadStoredBrief()!.mode : "live",
              createdAt: data.createdAt,
              messages: data.messages ?? [],
              vagueWords: data.vagueWords ?? [],
              evidence: data.evidence ?? [],
              plans: data.plans ?? [],
              questions: data.questions ?? [],
            };
            saveLiveSession({
              briefId: data.id,
              builderToken: targetToken,
              clientToken: storedSession && storedSession.briefId === data.id ? storedSession.clientToken : undefined,
            });
            saveActiveBrief(liveBrief);
            setBuilderToken(targetToken);
            setBrief(liveBrief);
            setSelectedPlanId(liveBrief.plans.some((plan) => plan.id === data.selectedPlanId) ? data.selectedPlanId : liveBrief.plans[1]?.id ?? liveBrief.plans[0]?.id ?? "");
            setQuestions(normalizeRanks(liveBrief.questions));
            setSharedAssumptions(Array.isArray(data.sharedAssumptions) ? data.sharedAssumptions : getBriefAssumptions(liveBrief));
            if (storedSession?.clientToken && storedSession.briefId === data.id) {
              setClientShareUrl(
                `${window.location.origin}${clientBriefPath(data.id, storedSession.clientToken)}`
              );
            }
            setHydrated(true);
            return;
          }
        } catch {
          // Report the failed load without replacing the requested brief.
        }
        if (!cancelled) {
          setLoadError("Could not load this brief. Check the link or retry the request.");
          setHydrated(true);
        }
        return;
      }

      if (cancelled) return;
      const active = loadStoredBrief();
      if (!active) {
        setIsEmpty(true);
        setHydrated(true);
        return;
      }
      if (active.mode === "live" || active.builderToken) {
        setLoadError("Open this brief from History or use its original builder link to continue.");
        setHydrated(true);
        return;
      }
      setBrief(active);
      const existing = loadReviewPayload(active.briefId);
      if (existing) {
        setSelectedPlanId(existing.selectedPlanId ?? active.plans[1]?.id ?? active.plans[0]?.id ?? "");
        setQuestions(normalizeRanks(existing.questions));
        setSharedAssumptions(existing.sharedAssumptions);
        setSavedPayload(existing);
      } else {
        setSelectedPlanId(active.plans[1]?.id ?? active.plans[0]?.id ?? "");
        setQuestions(normalizeRanks(active.questions));
        setSharedAssumptions(getBriefAssumptions(active));
      }
      setHydrated(true);
    }

    void hydrateReview();
    return () => {
      cancelled = true;
    };
  }, []);

  const excludedInV1 = useMemo(() => deriveExcludedInV1(questions), [questions]);

  const evidenceCounts = useMemo(() => {
    const counts = {
      confirmed: 0,
      unclear: 0,
      missing: 0,
      silent_assumption: 0,
    };
    for (const item of brief.evidence) {
      counts[item.status] += 1;
    }
    return counts;
  }, [brief.evidence]);

  function announce(msg: string) {
    setStatusMessage(msg);
    setSavedPayload(null);
  }

  function toggleQuote(id: string) {
    setExpandedQuotes((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function moveQuestion(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= questions.length) return;
    const copy = [...questions];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIndex, 0, moved);
    setQuestions(normalizeRanks(copy));
    announce(`Moved question to position ${nextIndex + 1}.`);
  }

  function removeQuestion(id: string) {
    const next = normalizeRanks(questions.filter((q) => q.id !== id));
    setQuestions(next);
    announce("Question removed from review list.");
  }

  function addQuestion() {
    if (questions.length >= 7) return;
    const nextNumber = questions.length + 1;
    const newQuestion: ReviewQuestion = {
      id: `q-custom-${Date.now()}`,
      prompt: "New question for client confirmation",
      whyItMatters: "Explain how this choice affects scope, timeline, or ownership.",
      rank: nextNumber,
      options: [
        {
          id: `opt-a-${Date.now()}`,
          label: "Keep simple for v1",
          description: "Minimal version for faster launch",
          effortLabel: "fastest",
          preselected: true,
        },
        {
          id: `opt-b-${Date.now()}`,
          label: "Add full workflow",
          description: "More customization or integration",
          effortLabel: "adds_time_cost",
          preselected: false,
        },
      ],
    };
    setQuestions(normalizeRanks([...questions, newQuestion]));
    announce(`Added question ${nextNumber} of 7.`);
  }

  function updateQuestionField(
    id: string,
    field: "prompt" | "whyItMatters",
    value: string
  ) {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, [field]: value } : q))
    );
    setSavedPayload(null);
  }

  function toggleOptionPreselected(questionId: string, optionId: string) {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== questionId) return q;
        return {
          ...q,
          options: q.options.map((opt) =>
            opt.id === optionId
              ? { ...opt, preselected: !opt.preselected }
              : { ...opt, preselected: false }
          ),
        };
      })
    );
    announce("Updated preselected option and v1 exclusions.");
  }

  function updateOptionLabel(questionId: string, optionId: string, label: string) {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== questionId) return q;
        return {
          ...q,
          options: q.options.map((opt) =>
            opt.id === optionId ? { ...opt, label } : opt
          ),
        };
      })
    );
    setSavedPayload(null);
  }

  function cycleOptionEffort(questionId: string, optionId: string) {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== questionId) return q;
        return {
          ...q,
          options: q.options.map((opt) => {
            if (opt.id !== optionId) return opt;
            const currentIdx = EFFORT_CYCLE.indexOf(opt.effortLabel);
            const nextLabel = EFFORT_CYCLE[(currentIdx + 1) % EFFORT_CYCLE.length];
            return { ...opt, effortLabel: nextLabel };
          }),
        };
      })
    );
    announce("Updated option effort label.");
  }

  function toggleAssumption(id: string) {
    setSharedAssumptions((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, acknowledged: !item.acknowledged } : item
      )
    );
    setSavedPayload(null);
  }

  function handleResetDraft() {
    const saved = loadReviewPayload(brief.briefId);
    setQuestions(normalizeRanks(saved?.questions ?? brief.questions));
    setSharedAssumptions(saved?.sharedAssumptions ?? getBriefAssumptions(brief));
    setSelectedPlanId(saved?.selectedPlanId ?? brief.plans[1]?.id ?? brief.plans[0]?.id ?? "");
    setSavedPayload(saved);
    setStatusMessage("Restored this brief's last saved review or analyzed questions.");
  }

  async function handleApproveReview() {
    const normalizedQuestions = normalizeRanks(questions);
    const selectedOptionIds = normalizedQuestions.flatMap((q) =>
      q.options.filter((opt) => opt.preselected).map((opt) => opt.id)
    );
    const payload: BuilderReviewPayload = {
      briefId: brief.briefId,
      projectTitle: brief.projectTitle,
      mode: brief.mode,
      selectedPlanId,
      questions: normalizedQuestions,
      sharedAssumptions,
      excludedInV1,
      reviewedAt: new Date().toISOString(),
    };
    saveReviewPayload(payload);

    if (builderToken) {
      setIsSaving(true);
      try {
        const res = await fetch(
          `/api/briefs/${encodeURIComponent(brief.briefId)}/review`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              "x-brief-token": builderToken,
            },
            body: JSON.stringify({
              questions: normalizedQuestions,
              evidence: brief.evidence,
              plans: brief.plans,
              selectedOptionIds,
              selectedPlanId,
              sharedAssumptions,
            }),
          }
        );

        if (!res.ok) {
          setStatusMessage(
            `Could not save review to server (HTTP ${res.status}). Kept a local copy instead.`
          );
          setSavedPayload(null);
          return;
        }

        const shareRes = await fetch(
          `/api/briefs/${encodeURIComponent(brief.briefId)}/share`,
          {
            method: "POST",
            headers: { "x-brief-token": builderToken },
          }
        );
        if (shareRes.ok) {
          const shareData = (await shareRes.json()) as {
            clientUrl?: string;
            builderUrl?: string;
          };
          if (!shareData.clientUrl) {
            setSavedPayload(null);
            setStatusMessage("Review saved, but the client link was missing. Please retry.");
            return;
          }
          setClientShareUrl(shareData.clientUrl);
        } else {
          setSavedPayload(null);
          setStatusMessage(`Review saved, but the share link could not be created (HTTP ${shareRes.status}). Please retry.`);
          return;
        }

        setSavedPayload(payload);
        setStatusMessage("Review saved to Supabase and client share link is ready.");
      } catch {
        setSavedPayload(null);
        setStatusMessage("Server unreachable. Your edits remain on this page; please retry.");
      } finally {
        setIsSaving(false);
      }
      return;
    }

    setSavedPayload(payload);
    setStatusMessage("Review saved locally (Demo Mode).");
  }

  async function handleCopyClientLink() {
    if (!clientShareUrl) return;
    try {
      await navigator.clipboard.writeText(clientShareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Clipboard may be unavailable
    }
  }

  async function handleCopyJson() {
    if (!savedPayload) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(savedPayload, null, 2));
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  if (!hydrated) return <p role="status" className="text-sm text-muted-foreground">Loading brief review…</p>;
  if (loadError) return <div role="alert" className="space-y-3"><p>{loadError}</p><Link href="/new" className="text-accent underline">Back to request entry</Link></div>;
  if (isEmpty) return (
    <section className="workspace-hero space-y-4 text-center">
      <WorkspaceKicker icon={ScanText}>Builder review</WorkspaceKicker>
      <h1 className="font-serif text-3xl tracking-tight text-foreground sm:text-4xl">No brief created yet</h1>
      <p className="mx-auto max-w-lg text-muted-foreground">Start a brief to compare plans and prepare client questions, or load the bakery example to explore the workflow.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/new" className={buttonVariants({ variant: "default" })}>Start a brief</Link>
        <Link href="/new?demo=bakery" className={buttonVariants({ variant: "outline" })}>Try bakery demo</Link>
      </div>
    </section>
  );

  return (
    <div className="space-y-8">
      {/* Header bar */}
      <div className="workspace-hero space-y-3">
        <WorkspaceKicker icon={ScanText}>Brief workspace · 02</WorkspaceKicker>
        <Link
          href="/new"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to request entry
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
                Builder review
              </h1>
              <Badge variant={brief.mode === "demo" ? "warning" : "accent"}>
                {brief.mode === "demo"
                  ? "Demo analysis · Local rules"
                  : "Live analysis"}
              </Badge>
            </div>
            <p className="text-sm sm:text-base text-muted-foreground">
              Reviewing{" "}
              <span className="font-medium text-foreground">
                {brief.projectTitle}
              </span>
              . Inspect client quotes, check assumptions, and trim to at most
              seven questions before sharing.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetDraft}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset draft
          </Button>
        </div>

        {/* Summary status strip */}
        <div
          aria-label="Evidence status summary"
          className="flex flex-wrap items-center gap-2 pt-1"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-xs">
            <StatusBadge status="confirmed" className="border-0 bg-transparent p-0" />
            <span className="font-mono font-semibold">{evidenceCounts.confirmed}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-xs">
            <StatusBadge status="unclear" className="border-0 bg-transparent p-0" />
            <span className="font-mono font-semibold">{evidenceCounts.unclear}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-xs">
            <StatusBadge status="missing" className="border-0 bg-transparent p-0" />
            <span className="font-mono font-semibold">{evidenceCounts.missing}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-xs">
            <StatusBadge
              status="silent_assumption"
              className="border-0 bg-transparent p-0"
            />
            <span className="font-mono font-semibold">
              {evidenceCounts.silent_assumption}
            </span>
          </span>
        </div>
      </div>

      {/* Live region for keyboard feedback */}
      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-accent/30 bg-accent-soft/60 px-4 py-2.5 text-sm text-foreground flex items-center gap-2"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Section 1: Three Builders Test */}
      <section aria-labelledby="plans-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
              Step 1 · Three Builders Test
            </p>
            <h2
              id="plans-heading"
              className="mt-1 font-serif text-2xl tracking-tight text-foreground sm:text-3xl"
            >
              Compare three plausible plans
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Select the baseline plan to frame your client questions.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {brief.plans.map((plan) => {
            const isSelected = selectedPlanId === plan.id;
            return (
              <button
                key={plan.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  setSelectedPlanId(plan.id);
                  announce(`Selected "${plan.name}" as baseline plan.`);
                }}
                className={cn(
                  "flex flex-col rounded-xl border p-5 text-left transition-colors cursor-pointer",
                  isSelected
                    ? "border-2 border-accent bg-accent-soft/45 shadow-xs"
                    : "border-border bg-surface hover:border-border-strong"
                )}
              >
                <div className="flex w-full items-start justify-between gap-2">
                  <h3 className="text-base font-semibold text-foreground">
                    {plan.name}
                  </h3>
                  <Badge
                    variant={
                      plan.effortLabel === "adds_time_cost"
                        ? "warning"
                        : plan.effortLabel === "standard"
                          ? "accent"
                          : "default"
                    }
                  >
                    {EFFORT_LABEL_TEXT[plan.effortLabel]}
                  </Badge>
                </div>

                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                  {plan.summary}
                </p>

                <ul className="mt-4 space-y-2 text-xs text-foreground/90">
                  {plan.keyDecisions.map((decision) => (
                    <li key={decision} className="flex items-start gap-2">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                      <span>{decision}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-4 text-xs font-medium text-accent">
                  {isSelected ? "✓ Selected baseline" : "Select as baseline"}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 2: Evidence & Vague-word warnings */}
      <section aria-labelledby="evidence-heading" className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
              Step 2 · Evidence check
            </p>
            <h2
              id="evidence-heading"
              className="mt-1 font-serif text-2xl tracking-tight text-foreground sm:text-3xl"
            >
              Inspect exact client wording
            </h2>
          </div>

          <div className="space-y-3">
            {brief.evidence.map((item) => {
              const hasQuote = Boolean(item.exactQuote);
              const isExpanded = Boolean(expandedQuotes[item.id]);
              return (
                <Card key={item.id} className="overflow-hidden">
                  <CardContent className="p-4 sm:p-5 space-y-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-foreground">
                          {item.topic}
                        </h3>
                        <p className="mt-0.5 text-sm text-muted-foreground leading-relaxed">
                          {item.summary}
                        </p>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>

                    {hasQuote && (
                      <div className="pt-1">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-controls={`quote-${item.id}`}
                          onClick={() => toggleQuote(item.id)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground hover:bg-surface-muted cursor-pointer"
                        >
                          {isExpanded ? (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <Quote className="h-3 w-3 text-accent" aria-hidden="true" />
                          <span>
                            {isExpanded ? "Hide exact quote" : "Inspect exact quote"}
                          </span>
                        </button>

                        {isExpanded && (
                          <div
                            id={`quote-${item.id}`}
                            className="mt-2.5 rounded-lg border border-border bg-background p-3 space-y-1.5"
                          >
                            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                              {item.speakerRole === "builder"
                                ? "Builder message — cannot confirm scope"
                                : "Exact client quote"}
                            </p>
                            <blockquote className="border-l-2 border-accent pl-3 font-mono text-xs text-foreground leading-relaxed">
                              “{item.exactQuote}”
                            </blockquote>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Side column: vague-word warnings + shared assumptions */}
        <div className="space-y-6">
          <Card className="border-unclear-border bg-unclear-bg/40">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm text-unclear-text">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                Vague-word warnings ({brief.vagueWords.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {brief.vagueWords.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No open-ended terms flagged in this sample.
                </p>
              ) : (
                brief.vagueWords.map((flag, idx) => (
                  <div
                    key={`${flag.word}-${idx}`}
                    className="rounded-lg border border-unclear-border/70 bg-surface p-2.5 text-xs space-y-1"
                  >
                    <p className="font-mono font-semibold text-unclear-text">
                      “{flag.word}”
                    </p>
                    <p className="text-muted-foreground leading-relaxed">
                      {flag.reason}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <EyeOff
                  className="h-4 w-4 shrink-0 text-assumption-text"
                  aria-hidden="true"
                />
                Shared assumptions checklist
              </CardTitle>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Items all three plans silently assume unless confirmed.
              </p>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {sharedAssumptions.map((item) => (
                <label
                  key={item.id}
                  className="flex items-start gap-2.5 rounded-lg border border-border bg-background p-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={item.acknowledged}
                    onChange={() => toggleAssumption(item.id)}
                    className="mt-0.5 h-4 w-4 rounded border-border-strong accent-accent"
                  />
                  <span className="space-y-0.5 text-xs">
                    <span className="block font-semibold text-foreground">
                      {item.topic}
                    </span>
                    <span className="block text-muted-foreground leading-relaxed">
                      {item.detail}
                    </span>
                  </span>
                </label>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Section 3: Editable questions (max 7) */}
      <section aria-labelledby="questions-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
              Step 3 · Client questions
            </p>
            <h2
              id="questions-heading"
              className="mt-1 font-serif text-2xl tracking-tight text-foreground sm:text-3xl"
            >
              Edit, reorder, and preselect ({questions.length} / 7)
            </h2>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addQuestion}
            disabled={questions.length >= 7}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add question
          </Button>
        </div>

        <div className="space-y-4">
          {questions.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center text-sm text-muted-foreground space-y-3">
                <p>No questions left in the outgoing review.</p>
                <Button type="button" size="sm" onClick={addQuestion}>
                  Add a question
                </Button>
              </CardContent>
            </Card>
          ) : (
            questions.map((question, index) => (
              <Card key={question.id}>
                <CardContent className="p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="mono">Q{index + 1}</Badge>
                      <span className="text-xs text-muted-foreground">
                        Ranked #{index + 1} for client link
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => moveQuestion(index, -1)}
                        disabled={index === 0}
                        aria-label={`Move question ${index + 1} up`}
                      >
                        <ArrowUp className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => moveQuestion(index, 1)}
                        disabled={index === questions.length - 1}
                        aria-label={`Move question ${index + 1} down`}
                      >
                        <ArrowDown className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeQuestion(question.id)}
                        aria-label={`Remove question ${index + 1}`}
                        className="text-missing-text hover:bg-missing-bg"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label
                        htmlFor={`prompt-${question.id}`}
                        className="text-xs font-medium text-muted-foreground"
                      >
                        Question prompt
                      </label>
                      <input
                        id={`prompt-${question.id}`}
                        type="text"
                        value={question.prompt}
                        onChange={(e) =>
                          updateQuestionField(question.id, "prompt", e.target.value)
                        }
                        className="flex h-10 w-full rounded-lg border border-border-strong bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring"
                      />
                    </div>
                    <div className="space-y-1">
                      <label
                        htmlFor={`why-${question.id}`}
                        className="text-xs font-medium text-muted-foreground"
                      >
                        Why this matters
                      </label>
                      <input
                        id={`why-${question.id}`}
                        type="text"
                        value={question.whyItMatters}
                        onChange={(e) =>
                          updateQuestionField(
                            question.id,
                            "whyItMatters",
                            e.target.value
                          )
                        }
                        className="flex h-10 w-full rounded-lg border border-border-strong bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring"
                      />
                    </div>
                  </div>

                  {/* Options */}
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Choices (select a default option; click effort pill to cycle)
                    </p>
                    <div className="grid gap-2">
                      {question.options.map((opt) => (
                        <div
                          key={opt.id}
                          className={cn(
                            "flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2.5 sm:flex-nowrap",
                            opt.preselected
                              ? "border-accent bg-accent-soft/50"
                              : "border-border bg-background"
                          )}
                        >
                          <div className="flex flex-1 items-center gap-2.5 min-w-0">
                            <input
                              type="radio"
                              name={`preselect-${question.id}`}
                              checked={opt.preselected}
                              onChange={() =>
                                toggleOptionPreselected(question.id, opt.id)
                              }
                              aria-label={`Preselect "${opt.label}" for question ${index + 1}`}
                              className="h-4 w-4 shrink-0 accent-accent"
                            />
                            <input
                              type="text"
                              value={opt.label}
                              onChange={(e) =>
                                updateOptionLabel(
                                  question.id,
                                  opt.id,
                                  e.target.value
                                )
                              }
                              aria-label={`Option label for question ${index + 1}`}
                              className="w-full min-w-0 rounded border border-transparent bg-transparent px-1 py-0.5 text-sm font-medium text-foreground focus:border-border-strong focus:bg-surface"
                            />
                          </div>

                          <div className="flex items-center gap-2 pl-6 sm:pl-0">
                            {!opt.preselected && (
                              <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                                Excluded if unchanged
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => cycleOptionEffort(question.id, opt.id)}
                              className="cursor-pointer rounded-full"
                              title="Click to cycle effort label"
                            >
                              <Badge
                                variant={
                                  opt.effortLabel === "adds_time_cost"
                                    ? "warning"
                                    : opt.effortLabel === "standard"
                                      ? "accent"
                                      : "default"
                                }
                              >
                                {EFFORT_LABEL_TEXT[opt.effortLabel]}
                              </Badge>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </section>

      {/* Section 4: Outgoing review summary & Not Included in v1 */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Not Included in v1 (derived preview)</CardTitle>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Automatically derived from unselected options on questions with a
              preselected default.
            </p>
          </CardHeader>
          <CardContent>
            {excludedInV1.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Preselect default choices above to preview excluded items.
              </p>
            ) : (
              <ul className="space-y-2 text-xs text-foreground">
                {excludedInV1.map((item) => (
                  <li
                    key={item}
                    className="rounded-lg border border-border bg-background px-3 py-2"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="border-accent/30 bg-accent-soft/35">
          <CardHeader className="pb-3">
            <CardTitle>Ready to share with client?</CardTitle>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Save your reviewed questions to create the client link. Local demo
              previews remain in this browser.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                size="lg"
                onClick={() => void handleApproveReview()}
                disabled={!hydrated || isSaving || questions.length === 0}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {isSaving ? "Saving review…" : "Save review for sharing"}
              </Button>
              {savedPayload && (
                <>
                  <Link
                    href={clientShareUrl ?? "/c/demo"}
                    className={cn(buttonVariants({ variant: "outline" }))}
                  >
                    {clientShareUrl ? "Open client link" : "Preview this brief locally"}
                  </Link>
                  {clientShareUrl && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => void handleCopyClientLink()}
                    >
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      {copiedLink ? "Copied client link" : "Copy client link"}
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void handleCopyJson()}
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    {copiedJson ? "Copied payload JSON" : "Copy outgoing JSON"}
                  </Button>
                </>
              )}
            </div>

            {savedPayload && clientShareUrl && (
              <div className="space-y-1.5">
                <label htmlFor="brief-client-link" className="text-xs font-medium text-foreground">Client link for {brief.projectTitle}</label>
                <input id="brief-client-link" readOnly value={clientShareUrl} onFocus={(event) => event.currentTarget.select()} className="w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-xs text-foreground" />
                <p className="text-xs text-muted-foreground">This link opens the saved client view for this brief.</p>
              </div>
            )}
            {savedPayload && !clientShareUrl && !builderToken && (
              <p className="text-xs text-muted-foreground">This local preview works in this browser only. Save a live brief to generate a shareable link.</p>
            )}

            {savedPayload && (
              <details className="rounded-lg border border-border bg-surface p-3 text-xs">
                <summary className="cursor-pointer font-medium text-foreground">
                  Inspect outgoing BuilderReviewPayload ({savedPayload.questions.length} questions)
                </summary>
                <pre className="mt-2.5 max-h-64 overflow-auto rounded bg-background p-3 font-mono text-[11px] leading-relaxed text-foreground">
                  {JSON.stringify(savedPayload, null, 2)}
                </pre>
              </details>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
