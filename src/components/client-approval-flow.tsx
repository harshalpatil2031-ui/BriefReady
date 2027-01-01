"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCopy,
  HelpCircle,
  Loader2,
  MessageSquareWarning,
  Quote,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import {
  ClientApprovalPayloadSchema,
  EFFORT_LABEL_TEXT,
  type ClientAnswer,
  type ClientApprovalPayload,
  type ReviewQuestion,
} from "@/lib/contract";
import {
  formatNumberedQuestionsForChat,
  loadStoredBrief,
  loadClientApproval,
  loadReviewPayload,
  saveClientApproval,
} from "@/lib/demo-store";
import type { BriefVersion } from "@/lib/contract";
import { PendingVersionApproval } from "./pending-version-approval";
import { BrandMark } from "./brand-mark";
import { Button, buttonVariants } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { cn } from "@/lib/utils";

interface ClientApprovalFlowProps {
  token: string;
}

function buildInitialAnswers(questions: ReviewQuestion[]): Record<string, ClientAnswer> {
  const map: Record<string, ClientAnswer> = {};
  for (const q of questions) {
    const preselected = q.options.find((opt) => opt.preselected);
    map[q.id] = {
      questionId: q.id,
      selectedOptionId: preselected?.id,
      decideLater: false,
      meaningCheckFlagged: false,
      meaningCheckNote: "",
    };
  }
  return map;
}

export function ClientApprovalFlow({ token }: ClientApprovalFlowProps) {
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const [invalidLink, setInvalidLink] = useState(false);
  const [briefId, setBriefId] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [questions, setQuestions] = useState<ReviewQuestion[]>([]);
  const [mode, setMode] = useState<"demo" | "live">("live");
  const [answers, setAnswers] = useState<Record<string, ClientAnswer>>({});
  const [clientName, setClientName] = useState("");
  const [approvalConfirmed, setApprovalConfirmed] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [approvedRecord, setApprovedRecord] =
    useState<ClientApprovalPayload | null>(null);
  const [copiedChat, setCopiedChat] = useState(false);
  const [pendingVersion, setPendingVersion] = useState<BriefVersion | null>(null);
  const [previousVersion, setPreviousVersion] = useState<BriefVersion | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function hydrateClient() {
      const params = new URLSearchParams(window.location.search);
      const urlBriefId = params.get("id");

      // Live client link flow: /c/<clientToken>?id=<briefId>
      if (urlBriefId && token !== "demo") {
        try {
          const res = await fetch(
            `/api/briefs/${encodeURIComponent(urlBriefId)}?role=client&token=${encodeURIComponent(token)}`
          );
          if (!res.ok) {
            if (!cancelled) {
              setInvalidLink(true);
              setHydrated(true);
            }
            return;
          }
          const data = await res.json();
          if (cancelled) return;
          const liveQuestions: ReviewQuestion[] = data.questions ?? [];
          setBriefId(data.id);
          setProjectTitle(data.projectTitle);
          setQuestions(liveQuestions);
          setMode("live");

          const latest = Array.isArray(data.versions) ? data.versions.at(-1) as BriefVersion | undefined : undefined;
          if (latest && latest.versionNumber > 1 && latest.status === "pending") {
            setPendingVersion(latest);
            setPreviousVersion([...data.versions].reverse().find((v: BriefVersion) => v.status === "approved") ?? null);
            setHydrated(true);
            return;
          }

          const latestApproved = Array.isArray(data.versions)
            ? [...data.versions].reverse().find((v: { status?: string }) => v.status === "approved")
            : undefined;

          if (Array.isArray(data.answers) && data.answers.length > 0) {
            const map = buildInitialAnswers(liveQuestions);
            for (const a of data.answers) {
              map[a.questionId] = {
                questionId: a.questionId,
                selectedOptionId: a.selectedOptionId,
                decideLater: Boolean(a.decideLater),
                meaningCheckFlagged: Boolean(a.meaningCorrection),
                meaningCheckNote: a.meaningCorrection ?? "",
              };
            }
            setAnswers(map);
          } else {
            setAnswers(buildInitialAnswers(liveQuestions));
          }

          if (latestApproved) {
            setClientName(latestApproved.approvedBy ?? "Client");
            setApprovalConfirmed(true);
            setApprovedRecord({
              token,
              briefId: data.id,
              projectTitle: data.projectTitle,
              mode: "live",
              version: latestApproved.versionNumber,
              clientName: latestApproved.approvedBy ?? "Client",
              approvalConfirmed: true,
              answers: [],
              approvedAt: latestApproved.approvedAt ?? new Date().toISOString(),
            });
          }

          setHydrated(true);
          return;
        } catch {
          if (!cancelled) {
            setInvalidLink(true);
            setHydrated(true);
          }
          return;
        }
      }

      const active = loadStoredBrief();
      const isDemoToken = active?.mode === "demo" && !active.builderToken && (token === "demo" || token === active.briefId);

      if (!active || !isDemoToken) {
        if (!cancelled) {
          setInvalidLink(true);
          setHydrated(true);
        }
        return;
      }

      setMode("demo");

      const review = loadReviewPayload(active.briefId);
      const activeQuestions = review?.questions ?? active.questions;
      const activeTitle = review?.projectTitle ?? active.projectTitle;

      setBriefId(active.briefId);
      setProjectTitle(activeTitle);
      setQuestions(activeQuestions);
      setMode(active.mode);

      const saved = loadClientApproval(active.briefId);
      if (saved) {
        setApprovedRecord(saved);
        setClientName(saved.clientName);
        setApprovalConfirmed(true);
        const map: Record<string, ClientAnswer> = {};
        for (const ans of saved.answers) {
          map[ans.questionId] = ans;
        }
        setAnswers(map);
      } else {
        setAnswers(buildInitialAnswers(activeQuestions));
      }

      setHydrated(true);
    }

    void hydrateClient();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const progressStats = useMemo(() => {
    let answered = 0;
    let open = 0;
    let flagged = 0;
    for (const q of questions) {
      const ans = answers[q.id];
      if (!ans) continue;
      if (ans.decideLater) {
        open += 1;
        answered += 1;
      } else if (ans.selectedOptionId) {
        answered += 1;
      }
      if (ans.meaningCheckFlagged) {
        flagged += 1;
      }
    }
    const percent =
      questions.length === 0 ? 0 : Math.round((answered / questions.length) * 100);
    return { answered, total: questions.length, open, flagged, percent };
  }, [questions, answers]);

  const numberedChatText = useMemo(
    () => formatNumberedQuestionsForChat(projectTitle, questions),
    [projectTitle, questions]
  );

  function selectOption(questionId: string, optionId: string) {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...(prev[questionId] ?? {
          questionId,
          decideLater: false,
          meaningCheckFlagged: false,
        }),
        selectedOptionId: optionId,
        decideLater: false,
      },
    }));
    setValidationError(null);
  }

  function selectDecideLater(questionId: string) {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...(prev[questionId] ?? {
          questionId,
          decideLater: false,
          meaningCheckFlagged: false,
        }),
        selectedOptionId: undefined,
        decideLater: true,
      },
    }));
    setValidationError(null);
  }

  function toggleMeaningCheck(questionId: string) {
    setAnswers((prev) => {
      const current = prev[questionId] ?? {
        questionId,
        decideLater: false,
        meaningCheckFlagged: false,
      };
      return {
        ...prev,
        [questionId]: {
          ...current,
          meaningCheckFlagged: !current.meaningCheckFlagged,
        },
      };
    });
  }

  function updateMeaningNote(questionId: string, note: string) {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...(prev[questionId] ?? {
          questionId,
          decideLater: false,
          meaningCheckFlagged: true,
        }),
        meaningCheckNote: note,
      },
    }));
  }

  async function handleCopyChatSummary() {
    try {
      await navigator.clipboard.writeText(numberedChatText);
      setCopiedChat(true);
      window.setTimeout(() => setCopiedChat(false), 1800);
    } catch {
      // Clipboard may be blocked in restricted contexts
    }
  }

  async function submitApproval() {
    setValidationError(null);
    setSubmitError(null);

    const payloadCandidate = {
      token,
      briefId,
      projectTitle,
      mode,
      version: 1,
      clientName,
      approvalConfirmed: approvalConfirmed ? (true as const) : undefined,
      answers: questions.map((q) => {
        const current = answers[q.id];
        return {
          questionId: q.id,
          selectedOptionId: current?.selectedOptionId,
          decideLater: Boolean(current?.decideLater),
          meaningCheckFlagged: Boolean(current?.meaningCheckFlagged),
          meaningCheckNote: current?.meaningCheckNote?.trim() || undefined,
        };
      }),
      approvedAt: new Date().toISOString(),
    };

    const parsed = ClientApprovalPayloadSchema.safeParse(payloadCandidate);
    if (!parsed.success) {
      setValidationError(
        parsed.error.issues[0]?.message ??
          "Please enter your name and confirm approval."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === "demo") {
        await new Promise((resolve) => setTimeout(resolve, 600));
        saveClientApproval(parsed.data);
        setApprovedRecord(parsed.data);
        router.replace("/summary");
        return;
      }

      // Persist answers then lock approval using Person 2's live routes
      const answersRes = await fetch(
        `/api/briefs/${encodeURIComponent(briefId)}/answers`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "x-brief-token": token,
          },
          body: JSON.stringify({
            answers: parsed.data.answers.map((a) => ({
              questionId: a.questionId,
              selectedOptionId: a.decideLater ? undefined : a.selectedOptionId,
              decideLater: a.decideLater,
              meaningCorrection: a.meaningCheckFlagged
                ? a.meaningCheckNote
                : undefined,
            })),
          }),
        }
      );

      if (!answersRes.ok) {
        setSubmitError(
          `Could not save your answers (HTTP ${answersRes.status}). All your choices and notes are still saved on this page — please retry.`
        );
        return;
      }

      const approveRes = await fetch(
        `/api/briefs/${encodeURIComponent(briefId)}/approve`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-brief-token": token,
          },
          body: JSON.stringify({
            typedName: parsed.data.clientName,
            explicitApproval: true,
          }),
        }
      );

      if (!approveRes.ok) {
        setSubmitError(
          `Could not record approval (HTTP ${approveRes.status}). Your choices and notes are still preserved — please retry.`
        );
        return;
      }

      const approveData = (await approveRes.json()) as {
        version?: { versionNumber?: number; approvedAt?: string };
      };
      const liveApproved: ClientApprovalPayload = {
        ...parsed.data,
        version: approveData.version?.versionNumber ?? 1,
        approvedAt: approveData.version?.approvedAt ?? parsed.data.approvedAt,
      };
      saveClientApproval(liveApproved);
      setApprovedRecord(liveApproved);
      router.replace(`/summary?id=${encodeURIComponent(briefId)}&token=${encodeURIComponent(token)}&role=client`);
    } catch {
      setSubmitError(
        "Could not reach the server. Your answers, name, and meaning-check notes are preserved — please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // Minimal client-friendly header
  const header = (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 ">
      <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
        <div className="flex items-center gap-2 font-semibold text-foreground">
          <BrandMark className="h-6 w-6" />
          <span className="text-[15px]">BriefReady</span>
        </div>
        <Badge variant={mode === "demo" ? "warning" : "accent"}>
          {mode === "demo" ? "Demo link · No login" : "Shared link"}
        </Badge>
      </div>
    </header>
  );

  if (hydrated && invalidLink) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        {header}
        <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-12">
          <Card className="w-full text-center">
            <CardHeader>
              <div className="mx-auto mb-2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-missing-bg text-missing-text">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <CardTitle className="text-xl">This client link is invalid</CardTitle>
              <p className="text-sm text-muted-foreground leading-relaxed">
                The link may have expired or the brief may have been deleted by
                the builder.
              </p>
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5">
              <Link
                href="/c/demo"
                className={cn(buttonVariants({ variant: "default" }), "w-full")}
              >
                Open bakery demo link
              </Link>
              <Link
                href="/"
                className={cn(buttonVariants({ variant: "outline" }), "w-full")}
              >
                Back to BriefReady
              </Link>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (hydrated && pendingVersion) {
    return <div className="min-h-screen flex flex-col bg-background">{header}<main id="main-content" className="mx-auto w-full max-w-2xl px-4 py-8"><PendingVersionApproval briefId={briefId} token={token} title={projectTitle} version={pendingVersion} previous={previousVersion} /></main></div>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {header}

      <main
        id="main-content"
        className="workspace-page mx-auto w-full max-w-2xl flex-1 px-4 py-6 sm:py-10 space-y-6"
      >
        {/* Intro + progress */}
        <div className="workspace-hero space-y-4">
          <div className="space-y-1.5">
            <p className="font-mono text-xs uppercase tracking-wider text-accent">
              Scope confirmation · v{approvedRecord?.version ?? 1}
            </p>
            <h1 className="font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
              {projectTitle}
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Tap your preferred choice for each question below. You can leave
              anything open or flag wording that doesn&apos;t match what you
              meant. No login required.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-surface p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-foreground">
                Progress: {progressStats.answered} of {progressStats.total}{" "}
                reviewed
              </span>
              <span className="font-mono text-muted-foreground">
                {progressStats.percent}%
              </span>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-surface-muted"
              role="progressbar"
              aria-valuenow={progressStats.percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Client review progress"
            >
              <div
                className="h-full rounded-full bg-accent transition-colors duration-300"
                style={{ width: `${progressStats.percent}%` }}
              />
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span>{progressStats.open} open decision(s)</span>
              <span>{progressStats.flagged} meaning check(s)</span>
            </div>
          </div>
        </div>

        {/* Approved receipt confirmation banner */}
        {approvedRecord && (
          <Card className="border-confirmed-border bg-confirmed-bg/70">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-confirmed-text"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-confirmed-text">
                    Scope approved by {approvedRecord.clientName} (v
                    {approvedRecord.version})
                  </p>
                  <p className="text-xs text-confirmed-text/90 leading-relaxed">
                    Your choices, open decisions, and any meaning checks are
                    recorded locally for this demo. Typed approval records the
                    shared scope and is not a legal e-signature.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pl-8">
                <Link
                  href={
                    mode === "live"
                      ? `/summary?id=${encodeURIComponent(briefId)}&token=${encodeURIComponent(token)}&role=client`
                      : "/summary"
                  }
                  className={cn(
                    buttonVariants({ variant: "default", size: "sm" })
                  )}
                >
                  View approved summary
                </Link>
                <Link
                  href="/review"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "bg-surface"
                  )}
                >
                  Back to builder review
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Question cards */}
        <div className="space-y-4">
          {questions.map((question, index) => {
            const ans = answers[question.id] ?? {
              questionId: question.id,
              decideLater: false,
              meaningCheckFlagged: false,
            };

            return (
              <Card key={question.id}>
                <CardContent className="p-4 sm:p-5 space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="mono">
                        Question {index + 1} of {questions.length}
                      </Badge>
                      {ans.decideLater && (
                        <Badge variant="warning">Open decision</Badge>
                      )}
                    </div>
                    <h2 className="text-base font-semibold text-foreground leading-snug">
                      {question.prompt}
                    </h2>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {question.whyItMatters}
                    </p>
                  </div>

                  {question.relatedQuote && (
                    <div className="rounded-lg border border-border bg-background p-3 space-y-1">
                      <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                        <Quote className="h-3 w-3 text-accent" aria-hidden="true" />
                        From your message
                      </p>
                      <blockquote className="font-mono text-xs text-foreground leading-relaxed">
                        “{question.relatedQuote}”
                      </blockquote>
                    </div>
                  )}

                  {/* Tap choice options */}
                  <div
                    role="radiogroup"
                    aria-label={question.prompt}
                    className="space-y-2.5"
                  >
                    {question.options.map((opt) => {
                      const isSelected =
                        !ans.decideLater && ans.selectedOptionId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => selectOption(question.id, opt.id)}
                          disabled={Boolean(approvedRecord)}
                          className={cn(
                            "flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer disabled:cursor-default",
                            isSelected
                              ? "border-2 border-accent bg-accent-soft/60"
                              : "border-border-strong bg-surface hover:bg-surface-muted"
                          )}
                        >
                          <div className="space-y-0.5">
                            <span className="block text-sm font-semibold text-foreground">
                              {opt.label}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              {opt.description}
                            </span>
                          </div>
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
                      );
                    })}

                    <button
                      type="button"
                      role="radio"
                      aria-checked={ans.decideLater}
                      onClick={() => selectDecideLater(question.id)}
                      disabled={Boolean(approvedRecord)}
                      className={cn(
                        "flex min-h-[48px] w-full items-center gap-2.5 rounded-xl border border-dashed px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer disabled:cursor-default",
                        ans.decideLater
                          ? "border-unclear-border bg-unclear-bg text-unclear-text"
                          : "border-border-strong bg-background text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Not sure / Decide later</span>
                    </button>
                  </div>

                  {/* Meaning check action */}
                  <div className="border-t border-border pt-3 space-y-2.5">
                    <button
                      type="button"
                      aria-expanded={ans.meaningCheckFlagged}
                      onClick={() => toggleMeaningCheck(question.id)}
                      disabled={Boolean(approvedRecord)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer disabled:cursor-default",
                        ans.meaningCheckFlagged
                          ? "bg-unclear-bg text-unclear-text border border-unclear-border"
                          : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
                      )}
                    >
                      <MessageSquareWarning
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>That&apos;s not what I meant</span>
                    </button>

                    {ans.meaningCheckFlagged && (
                      <div className="space-y-1.5">
                        <label
                          htmlFor={`meaning-${question.id}`}
                          className="block text-xs font-medium text-foreground"
                        >
                          Tell the builder what you meant (visible in their review)
                        </label>
                        <Textarea
                          id={`meaning-${question.id}`}
                          rows={2}
                          value={ans.meaningCheckNote ?? ""}
                          onChange={(e) =>
                            updateMeaningNote(question.id, e.target.value)
                          }
                          disabled={Boolean(approvedRecord)}
                          placeholder="e.g., I meant only WhatsApp orders for now, not a full checkout."
                          className="min-h-[76px] text-xs"
                        />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Numbered chat copy */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-sm">Prefer replying in chat?</CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleCopyChatSummary()}
              >
                <ClipboardCopy className="h-3.5 w-3.5" aria-hidden="true" />
                {copiedChat ? "Copied!" : "Copy numbered questions"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Contains the exact same questions shown above so you can paste
              them into WhatsApp or email.
            </p>
          </CardHeader>
          <CardContent>
            <pre className="whitespace-pre-wrap rounded-lg border border-border bg-background p-3 font-mono text-[11px] leading-relaxed text-foreground">
              {numberedChatText}
            </pre>
          </CardContent>
        </Card>

        {/* Typed name & approval confirmation */}
        {!approvedRecord && (
          <Card className="border-accent/30 bg-accent-soft/35">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                Record shared scope approval
              </CardTitle>
              <p className="text-xs text-muted-foreground leading-relaxed">
                This records your choices as the shared v1 scope. It is{" "}
                <strong className="font-semibold text-foreground">
                  not a legal e-signature
                </strong>
                . Items marked &ldquo;Decide later&rdquo; stay listed under Open
                Decisions.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="client-name"
                  className="block text-sm font-medium text-foreground"
                >
                  Your name
                </label>
                <input
                  id="client-name"
                  type="text"
                  value={clientName}
                  onChange={(e) => {
                    setClientName(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="e.g., Ananya"
                  maxLength={100}
                  disabled={isSubmitting}
                  className="flex h-12 w-full rounded-xl border border-border-strong bg-surface px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring disabled:opacity-50"
                />
              </div>

              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={approvalConfirmed}
                  onChange={(e) => {
                    setApprovalConfirmed(e.target.checked);
                    if (validationError) setValidationError(null);
                  }}
                  disabled={isSubmitting}
                  className="mt-0.5 h-4 w-4 rounded border-border-strong accent-accent"
                />
                <span className="text-xs font-medium text-foreground leading-relaxed">
                  I reviewed these choices and approve recording this as the v1
                  shared scope (not a legal signature).
                </span>
              </label>

              {validationError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-missing-border bg-missing-bg px-3.5 py-2.5 text-xs text-missing-text"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{validationError}</span>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="rounded-xl border border-missing-border bg-missing-bg p-3.5 text-xs text-missing-text space-y-2.5"
                >
                  <p>{submitError}</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void submitApproval()}
                      className="bg-surface text-foreground"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Retry submission
                    </Button>
                  </div>
                </div>
              )}

              <Button
                type="button"
                size="lg"
                className="w-full min-h-[48px]"
                onClick={() => void submitApproval()}
                disabled={isSubmitting || !hydrated}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Recording approval…
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Approve v1 shared scope
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
