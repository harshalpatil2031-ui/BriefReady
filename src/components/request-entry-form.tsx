"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileText,
  FlaskConical,
  Loader2,
  MessageSquareText,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  CreateBriefRequestSchema,
  CreateBriefResponseSchema,
  EFFORT_LABEL_TEXT,
  type CreateBriefResponse,
  type InputMode,
} from "@/lib/contract";
import {
  SAMPLE_BAKERY_CHAT,
  SAMPLE_BAKERY_PREVIEW,
  SAMPLE_BAKERY_TITLE,
  detectVagueWordsInText,
  extractLinesPreview,
} from "@/lib/sample-bakery";
import { Button, buttonVariants } from "./ui/button";
import { saveActiveBrief } from "@/lib/demo-store";
import { clearLiveSession, saveLiveSession } from "@/lib/brief-session";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { StatusBadge } from "./ui/status-badge";
import { cn } from "@/lib/utils";

interface RequestEntryFormProps {
  initialDemo?: boolean;
}

const LOADING_STEPS = [
  "Cleaning timestamps and normalizing speakers…",
  "Checking candidate quotes against client wording…",
  "Preparing three plausible interpretations…",
];

export function RequestEntryForm({ initialDemo = false }: RequestEntryFormProps) {
  const [inputMode, setInputMode] = useState<InputMode>("chat");
  const [projectTitle, setProjectTitle] = useState(
    initialDemo ? SAMPLE_BAKERY_TITLE : ""
  );
  const [rawText, setRawText] = useState(initialDemo ? SAMPLE_BAKERY_CHAT : "");
  const [aiNoticeAccepted, setAiNoticeAccepted] = useState(initialDemo);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<CreateBriefResponse | null>(null);
  const [liveSessionLink, setLiveSessionLink] = useState<string | null>(null);

  const trimmed = rawText.trim();
  const vagueWords = useMemo(() => detectVagueWordsInText(rawText), [rawText]);
  const stats = useMemo(() => extractLinesPreview(rawText), [rawText]);

  useEffect(() => {
    if (!isLoading) return;
    setLoadingStep(0);
    const interval = window.setInterval(() => {
      setLoadingStep((prev) =>
        prev < LOADING_STEPS.length - 1 ? prev + 1 : prev
      );
    }, 650);
    return () => window.clearInterval(interval);
  }, [isLoading]);

  function handleLoadSample() {
    setInputMode("chat");
    setProjectTitle(SAMPLE_BAKERY_TITLE);
    setRawText(SAMPLE_BAKERY_CHAT);
    setValidationError(null);
    setRequestError(null);
    setResult(null);
  }

  function handleClear() {
    setProjectTitle("");
    setRawText("");
    setValidationError(null);
    setRequestError(null);
    setResult(null);
  }

  async function runAnalysis(forceDemo = false) {
    setValidationError(null);
    setRequestError(null);

    const parsed = CreateBriefRequestSchema.safeParse({
      projectTitle: projectTitle.trim() || undefined,
      rawText,
      inputMode,
      aiNoticeAccepted: aiNoticeAccepted ? true : undefined,
      useDemoMode: forceDemo,
    });

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      setValidationError(
        firstIssue?.message ?? "Please check the required fields before continuing."
      );
      return;
    }

    setIsLoading(true);

    try {
      if (forceDemo) {
        await new Promise((resolve) => setTimeout(resolve, 900));
        const customTitle =
          parsed.data.projectTitle || "Untitled Client Brief (Demo Preview)";
        const isBakerySample =
          parsed.data.rawText.includes("Crumb & Hearth") ||
          parsed.data.rawText.includes("bakery");

        if (isBakerySample) {
          const preview: CreateBriefResponse = {
            ...SAMPLE_BAKERY_PREVIEW,
            projectTitle: customTitle,
            mode: "demo",
            createdAt: new Date().toISOString(),
          };
          clearLiveSession();
          setLiveSessionLink(null);
          saveActiveBrief(preview);
          setResult(preview);
        } else {
          const detected = detectVagueWordsInText(parsed.data.rawText);
          const preview: CreateBriefResponse = {
            ...SAMPLE_BAKERY_PREVIEW,
            briefId: `demo-${Date.now()}`,
            projectTitle: customTitle,
            mode: "demo",
            createdAt: new Date().toISOString(),
            vagueWords: detected.map((word, index) => ({
              word,
              messageId: `custom-${index}`,
              reason: "Flagged in demo mode as an open-ended word that needs clarification.",
            })),
            messages: [
              {
                id: "custom-0",
                speaker: "Client",
                role: "client",
                text: parsed.data.rawText.slice(0, 500),
              },
            ],
            evidence: [
              {
                id: "custom-e1",
                topic: "Pasted client request",
                summary:
                  "Demo mode preserves your text verbatim. Configure Supabase and Gemini in .env.local for live analysis.",
                status: "unclear",
                exactQuote: parsed.data.rawText.slice(0, 140),
                sourceMessageId: "custom-0",
                speakerRole: "client",
              },
              {
                id: "custom-e2",
                topic: "Timeline & deliverables",
                summary: "Confirm exact launch date and what is excluded from v1.",
                status: "missing",
              },
              {
                id: "custom-e3",
                topic: "Assets & domain ownership",
                summary: "Shared assumption checklist item requiring client confirmation.",
                status: "silent_assumption",
              },
            ],
          };
          clearLiveSession();
          setLiveSessionLink(null);
          saveActiveBrief(preview);
          setResult(preview);
        }
        return;
      }

      // Connect to the shared API contract implemented in Issue 2 / Issue 5 / Issue 8
      const response = await fetch("/api/briefs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (!response.ok) {
        const message =
          response.status === 503
            ? "Supabase is not configured yet (missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local). Your pasted text is safely preserved — configure .env.local to save live briefs, or open the Demo Mode preview."
            : response.status === 404
              ? "The live analysis API (/api/briefs) was not found. Your pasted text is safely preserved — retry or open the Demo Mode preview."
              : `Analysis request failed (HTTP ${response.status}). Your pasted text is safely preserved — please retry or use Demo Mode preview.`;
        setRequestError(message);
        return;
      }

      const json = await response.json();
      const validated = CreateBriefResponseSchema.safeParse(json);
      if (!validated.success) {
        setRequestError(
          "Received an unexpected response format from /api/briefs. Your pasted text is preserved."
        );
        return;
      }

      saveActiveBrief(validated.data);
      if (validated.data.builderToken) {
        saveLiveSession({
          briefId: validated.data.briefId,
          builderToken: validated.data.builderToken,
          clientToken: validated.data.clientToken,
        });
        setLiveSessionLink(
          `/review?id=${encodeURIComponent(validated.data.briefId)}&token=${encodeURIComponent(validated.data.builderToken)}`
        );
      } else {
        setLiveSessionLink(null);
      }
      setResult(validated.data);
    } catch {
      setRequestError(
        "Could not reach the analysis service. Check your connection and retry — your pasted text has not been lost."
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runAnalysis(false);
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <Card>
          <CardHeader className="pb-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="text-lg">Request details</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  Paste a messy chat excerpt or a short paragraph from your
                  client.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleLoadSample}
                  disabled={isLoading}
                >
                  <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  Load bakery sample
                </Button>
                {rawText.length > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleClear}
                    disabled={isLoading}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            {/* Input mode toggle */}
            <fieldset className="space-y-2">
              <legend className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Input format
              </legend>
              <div className="inline-flex rounded-lg border border-border bg-surface-muted p-1">
                <button
                  type="button"
                  onClick={() => setInputMode("chat")}
                  aria-pressed={inputMode === "chat"}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    inputMode === "chat"
                      ? "bg-surface text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                  Chat excerpt
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode("paragraph")}
                  aria-pressed={inputMode === "paragraph"}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    inputMode === "paragraph"
                      ? "bg-surface text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  Paragraph brief
                </button>
              </div>
            </fieldset>

            {/* Optional project title */}
            <div className="space-y-1.5">
              <label
                htmlFor="project-title"
                className="block text-sm font-medium text-foreground"
              >
                Project title{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </label>
              <input
                id="project-title"
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                placeholder="e.g., Crumb & Hearth Bakery Website"
                maxLength={120}
                disabled={isLoading}
                className="flex h-10 w-full rounded-lg border border-border-strong bg-surface px-3.5 text-sm text-foreground placeholder:text-muted-foreground/75 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring disabled:opacity-50"
              />
            </div>

            {/* Raw client text */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="raw-request"
                  className="block text-sm font-medium text-foreground"
                >
                  Client request or chat
                </label>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {trimmed.length.toLocaleString()} / 20,000 chars
                </span>
              </div>

              <Textarea
                id="raw-request"
                value={rawText}
                onChange={(e) => {
                  setRawText(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder={
                  inputMode === "chat"
                    ? "Paste WhatsApp, email, or Slack lines here… Timestamps are cleaned automatically."
                    : "Paste the client's project description paragraph here…"
                }
                rows={9}
                disabled={isLoading}
                aria-invalid={Boolean(validationError && trimmed.length < 20)}
                aria-describedby="request-helper"
              />

              <div
                id="request-helper"
                className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
              >
                {trimmed.length === 0 ? (
                  <span>
                    Nothing pasted yet. Use{" "}
                    <button
                      type="button"
                      onClick={handleLoadSample}
                      className="font-medium text-accent underline underline-offset-2 hover:text-accent-hover cursor-pointer"
                    >
                      Load bakery sample
                    </button>{" "}
                    to try the fictional demo chat.
                  </span>
                ) : (
                  <>
                    <Badge variant="mono">
                      {stats.lineCount} {stats.lineCount === 1 ? "line" : "lines"}
                    </Badge>
                    {stats.speakerCount > 0 && (
                      <Badge variant="mono">
                        {stats.speakerCount}{" "}
                        {stats.speakerCount === 1 ? "speaker" : "speakers"}
                      </Badge>
                    )}
                    {stats.hasTimestamps && (
                      <Badge variant="accent">Timestamps will be cleaned</Badge>
                    )}
                    {vagueWords.length > 0 && (
                      <Badge variant="warning">
                        Vague wording: {vagueWords.slice(0, 4).join(", ")}
                        {vagueWords.length > 4 ? "…" : ""}
                      </Badge>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* AI provider privacy notice */}
            <div className="rounded-xl border border-border bg-background p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <ShieldAlert
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <div className="space-y-1 text-xs leading-relaxed text-muted-foreground">
                  <p className="font-semibold text-foreground">
                    Before sending text to an AI provider
                  </p>
                  <p>
                    Remove passwords, phone numbers, payment details, or
                    sensitive personal information. Live analysis sends this
                    text from the server to the configured Gemini model. In demo
                    mode, analysis stays in your browser using sample logic.
                  </p>
                </div>
              </div>

              <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={aiNoticeAccepted}
                  onChange={(e) => {
                    setAiNoticeAccepted(e.target.checked);
                    if (validationError) setValidationError(null);
                  }}
                  disabled={isLoading}
                  className="mt-0.5 h-4 w-4 rounded border-border-strong accent-accent"
                />
                <span className="text-xs font-medium text-foreground">
                  I have removed sensitive details and understand how this text
                  is processed.
                </span>
              </label>
            </div>

            {/* Validation error banner */}
            {validationError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-missing-border bg-missing-bg px-4 py-3 text-sm text-missing-text"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{validationError}</span>
              </div>
            )}

            {/* Failure state banner with preserved text + retry */}
            {requestError && (
              <div
                role="alert"
                className="rounded-xl border border-missing-border bg-missing-bg p-4 text-sm text-missing-text space-y-3"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="font-semibold">Analysis could not finish</p>
                    <p className="text-xs leading-relaxed opacity-90">
                      {requestError}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pl-6">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void runAnalysis(false)}
                    disabled={isLoading}
                    className="bg-surface text-foreground"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Retry analysis
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="default"
                    onClick={() => void runAnalysis(true)}
                    disabled={isLoading}
                  >
                    <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                    Open Demo Mode preview
                  </Button>
                </div>
              </div>
            )}

            {/* Submit actions */}
            <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={() => void runAnalysis(true)}
                disabled={isLoading || trimmed.length === 0}
              >
                <FlaskConical className="h-4 w-4 text-accent" aria-hidden="true" />
                Preview in demo mode
              </Button>

              <Button
                type="submit"
                size="lg"
                disabled={isLoading || trimmed.length === 0}
                className="w-full sm:w-auto"
              >
                {isLoading ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    Analyzing request…
                  </>
                ) : (
                  <>
                    Analyze request
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>

      {/* Loading state panel */}
      {isLoading && (
        <Card
          role="status"
          aria-live="polite"
          className="border-accent/30 bg-accent-soft/40"
        >
          <CardContent className="p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <Loader2
                className="mt-0.5 h-5 w-5 shrink-0 animate-spin text-accent"
                aria-hidden="true"
              />
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-foreground">
                  Preparing your evidence-backed brief
                </p>
                <p className="text-sm text-muted-foreground">
                  {LOADING_STEPS[loadingStep]}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Result preview panel */}
      {result && !isLoading && (
        <section
          aria-label="Analysis preview"
          className="space-y-5 animate-rise"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/30 bg-accent-soft/60 px-4 py-3">
            <div className="flex flex-wrap items-center gap-2.5 text-sm">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-accent"
                aria-hidden="true"
              />
              <span className="font-semibold text-foreground">
                {result.projectTitle}
              </span>
              <Badge variant={result.mode === "demo" ? "warning" : "accent"}>
                {result.mode === "demo" ? "Demo mode · Fictional sample" : "Live analysis"}
              </Badge>
              {typeof result.latencyMs === "number" && (
                <Badge variant="mono">{(result.latencyMs / 1000).toFixed(2)}s</Badge>
              )}
            </div>
            <Link
              href={liveSessionLink ?? "/review"}
              className={cn(buttonVariants({ variant: "default", size: "sm" }))}
            >
              Open builder review
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Evidence preview */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Evidence check preview</CardTitle>
              <p className="text-sm text-muted-foreground">
                Client quotes are verified verbatim. Builder-only suggestions
                never become Confirmed automatically.
              </p>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {result.evidence.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-border bg-background p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {item.topic}
                    </span>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {item.summary}
                  </p>
                  {item.exactQuote && (
                    <blockquote className="border-l-2 border-border-strong pl-2.5 font-mono text-[11px] text-foreground/85">
                      “{item.exactQuote}”
                    </blockquote>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Three plans preview */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Three Builders Test (preview)</CardTitle>
              <p className="text-sm text-muted-foreground">
                Three plausible interpretations compared side by side. Full
                review and question editing land in Issue 4.
              </p>
            </CardHeader>
            <CardContent className="grid gap-3 lg:grid-cols-3">
              {result.plans.map((plan) => (
                <div
                  key={plan.id}
                  className="rounded-xl border border-border bg-background p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-semibold text-foreground">
                      {plan.name}
                    </h4>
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
                  <p className="text-xs text-muted-foreground">
                    {plan.summary}
                  </p>
                  <ul className="space-y-1.5 text-xs text-foreground/90">
                    {plan.keyDecisions.map((decision) => (
                      <li key={decision} className="flex items-start gap-2">
                        <span
                          className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent"
                          aria-hidden="true"
                        />
                        <span>{decision}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>
      )}
    </div>
  );
}
