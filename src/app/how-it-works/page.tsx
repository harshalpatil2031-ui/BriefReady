import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileDiff,
  KeyRound,
  Layers,
  Lock,
  MessageSquareQuote,
  ShieldCheck,
  Smartphone,
  Trash2,
  UserCheck,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { GlassSpotlight } from "@/components/glass-spotlight";
import { ScrollReveal } from "@/components/scroll-reveal";
import { buttonVariants } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "How it works · BriefReady",
  description:
    "A detailed walkthrough of how BriefReady turns messy client chats into verified, approved, versioned project scopes without AI guesswork.",
};

const WORKFLOW_STAGES = [
  {
    number: "01",
    title: "Chat Cleaning & Evidence Verification",
    summary:
      "Raw messages are normalized without changing client wording, then every proposed requirement is checked against an exact source quote.",
    icon: MessageSquareQuote,
    accent: "from-[#8b7cff]/20 to-transparent",
    mechanics: [
      {
        heading: "Paragraph and multi-speaker normalization",
        detail:
          "Strips chat timestamps and separates speakers into client, builder, or unknown roles while keeping every word verbatim.",
      },
      {
        heading: "Vague-word flagging",
        detail:
          "Highlights subjective terms like “modern”, “simple”, “clean”, “soon”, and “easily” so expectations are defined before building starts.",
      },
      {
        heading: "Strict verbatim quote checks",
        detail:
          "A point becomes Confirmed only when its quote matches an explicit client message. Builder-only suggestions, invented quotes, and unknown-speaker lines stay Unclear.",
      },
    ],
    callout:
      "Example: In the Crumb & Hearth chat, “Oh we definitely need pickup orders from our Pune shop.” can be Confirmed, while Rohan’s Razorpay suggestion stays Unclear.",
  },
  {
    number: "02",
    title: "The Three Builders Test",
    summary:
      "Instead of producing one optimistic summary, BriefReady asks for three plausible project interpretations concurrently to expose hidden disagreements.",
    icon: Layers,
    accent: "from-[#38bdf8]/18 to-transparent",
    mechanics: [
      {
        heading: "Three effort tiers side by side",
        detail:
          "Compares a lean first release (Fastest), a balanced build (Standard), and a fuller platform (Adds time/cost) so differences are visible immediately.",
      },
      {
        heading: "Fixed shared-assumption checklist",
        detail:
          "Even when all three plans agree, BriefReady checks unstated ownership for content, domain/hosting, delivery handoff, and payment setup.",
      },
      {
        heading: "Safe demo fallback",
        detail:
          "If no AI provider key is configured or a model call fails, the pipeline falls back to a clearly labeled deterministic demo mode without inventing confirmed quotes.",
      },
    ],
    callout:
      "Why it matters: A single-prompt summary often hides the exact assumption all three builders silently share—like who buys the domain or writes final menu copy.",
  },
  {
    number: "03",
    title: "Builder Review & Question Ranking",
    summary:
      "Before anything reaches the client, the builder stays in control—editing questions, trimming noise, and locking what stays out of v1.",
    icon: ClipboardCheck,
    accent: "from-[#34d399]/16 to-transparent",
    mechanics: [
      {
        heading: "Ranked by likely rework (max 7)",
        detail:
          "High-impact decisions around payments, delivery, content ownership, and launch dates rise to the top. The question list is capped at seven so clients actually finish.",
      },
      {
        heading: "Effort labels on every option",
        detail:
          "Each choice carries a plain-language effort tag—Fastest, Standard, or Adds time/cost—so tradeoffs are clear without quoting automated prices.",
      },
      {
        heading: "Automatic exclusions",
        detail:
          "Unselected options automatically populate Not Included in v1, turning “we never discussed that” into an explicit shared boundary.",
      },
    ],
    callout:
      "Builder safeguard: Re-saving the review screen runs server-side evidence checks again, so forged or unsupported Confirmed edits are downgraded back to Unclear.",
  },
  {
    number: "04",
    title: "Frictionless Client Approval",
    summary:
      "Clients open a private, phone-friendly link with no account or login—just clear choices right beside their own original words.",
    icon: Smartphone,
    accent: "from-[#fbbf24]/16 to-transparent",
    mechanics: [
      {
        heading: "Large tap targets beside exact quotes",
        detail:
          "Every question links back to the relevant client phrasing so approvals take quick taps on a phone rather than reading a dense PDF.",
      },
      {
        heading: "Two escape hatches for honesty",
        detail:
          "Clients can choose “Not sure / Decide later” to keep an item in Open Decisions, or “That’s not what I meant” to flag a misunderstanding directly to the builder.",
      },
      {
        heading: "Typed-name approval & chat copy",
        detail:
          "Explicit approval captures a typed name to lock the shared scope record. A numbered question summary is also available for quick WhatsApp replies.",
      },
    ],
    callout:
      "Note: Typed-name approval records the shared scope inside BriefReady—it is not presented as a legal e-signature.",
  },
  {
    number: "05",
    title: "Immutable v1, Exports & v2 Changes",
    summary:
      "Once approved, v1 becomes a read-only snapshot. Later requests never rewrite history—they open a separate v2 draft with a visible diff.",
    icon: FileDiff,
    accent: "from-[#a78bfa]/18 to-transparent",
    mechanics: [
      {
        heading: "Read-only approved snapshots",
        detail:
          "After v1 is approved, attempts to overwrite review data, client answers, or re-approve v1 are rejected by the server.",
      },
      {
        heading: "Five-section exports",
        detail:
          "Download Markdown or copy a WhatsApp-ready summary containing Confirmed Scope, Not Included, Open Decisions, Who Provides What, and What Done Looks Like.",
      },
      {
        heading: "Versioned change requests (v1 → v2)",
        detail:
          "When a client later asks for online payment, BriefReady creates a pending v2 draft with additions, removals, and the builder’s manual time/cost note while v1 stays intact.",
      },
    ],
    callout:
      "Continuity: Exports always match the exact version selected, so both sides can compare what v1 covered against what v2 adds.",
  },
];

const EVIDENCE_GUIDE = [
  {
    status: "confirmed" as const,
    rule: "Exact verbatim quote from an explicit client statement or selected answer.",
    bakeryExample:
      "“Oh we definitely need pickup orders from our Pune shop.” — verified client quote.",
  },
  {
    status: "unclear" as const,
    rule: "Wording with multiple interpretations, builder-only claims, or unverified/unknown-speaker quotes.",
    bakeryExample:
      "Builder suggested “full online checkout with Razorpay,” or client said “modern website.”",
  },
  {
    status: "missing" as const,
    rule: "A scope-critical decision that has no answer yet.",
    bakeryExample:
      "Delivery zones and fees — client explicitly replied “Not sure about delivery yet.”",
  },
  {
    status: "silent_assumption" as const,
    rule: "An unstated assumption shared across plans that still needs confirmation.",
    bakeryExample:
      "Who buys the domain, hosts the site, and approves final menu photos and copy.",
  },
];

const EFFORT_LABELS = [
  {
    label: "Fastest",
    style: "border-confirmed-border bg-confirmed-bg text-confirmed-text",
    description: "Lowest setup and fewest dependencies for an early launch.",
  },
  {
    label: "Standard",
    style: "border-white/15 bg-white/[0.06] text-foreground",
    description: "Balanced workflow covering the core need cleanly.",
  },
  {
    label: "Adds time/cost",
    style: "border-unclear-border bg-unclear-bg text-unclear-text",
    description: "Extra integrations, rules, or admin work beyond the baseline.",
  },
];

const GUARDRAILS = [
  {
    icon: ShieldCheck,
    title: "No scope hallucinations",
    description:
      "AI proposes interpretations, but deterministic TypeScript checks every quote against client messages before anything is marked Confirmed.",
  },
  {
    icon: KeyRound,
    title: "Server-side credentials only",
    description:
      "AI provider and Supabase service-role keys stay strictly on the server and are never shipped to the browser.",
  },
  {
    icon: UserCheck,
    title: "Separate private links",
    description:
      "Builders and clients receive distinct capability tokens so client links only expose what the client needs to answer and approve.",
  },
  {
    icon: Trash2,
    title: "Full brief deletion",
    description:
      "Deleting a brief cascades across stored evidence, review choices, and saved versions, immediately invalidating shared links.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader activePath="/how-it-works" />

      <main id="main-content" className="flex-1">
        {/* Page Header */}
        <section className="px-4 pt-12 pb-12 sm:px-6 sm:pt-16 sm:pb-16 lg:px-8">
          <div className="mx-auto max-w-4xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#a79bff]">
              Deep-dive workflow
            </p>
            <h1 className="mt-3 font-serif text-[clamp(2.35rem,5.2vw,4.25rem)] leading-[1.06] tracking-[-0.04em] text-foreground">
              How BriefReady turns messy chats into{" "}
              <span className="text-[#c1b2ff]">verified, versioned scopes</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              This walkthrough breaks down the concrete mechanics behind every
              stage—from verbatim quote checks and the Three Builders Test to
              immutable v1 approvals and v2 change diffs—without AI guesswork.
            </p>

            {/* Quick stage jump links */}
            <nav
              aria-label="Workflow stages"
              className="mt-7 flex flex-wrap gap-2"
            >
              {WORKFLOW_STAGES.map((stage) => (
                <a
                  key={stage.number}
                  href={`#stage-${stage.number}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-white/25 hover:bg-white/[0.08] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span className="font-mono text-[#a79bff]">{stage.number}</span>
                  <span>{stage.title.split(" & ")[0]}</span>
                </a>
              ))}
            </nav>
          </div>
        </section>

        {/* 5-Stage Deep Dive */}
        <section className="border-t border-white/[0.07] py-14 sm:py-20">
          <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6 lg:px-8">
            {WORKFLOW_STAGES.map((stage, index) => {
              const Icon = stage.icon;
              return (
                <ScrollReveal key={stage.number} delayMs={index * 45}>
                  <article
                    id={`stage-${stage.number}`}
                    className="scroll-mt-24"
                  >
                    <GlassSpotlight className="p-6 sm:p-8">
                      <div
                        aria-hidden="true"
                        className={cn(
                          "pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b opacity-75",
                          stage.accent
                        )}
                      />
                      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex items-start gap-4">
                          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.07] text-[#c5bdff]">
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                              Stage {stage.number}
                            </p>
                            <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                              {stage.title}
                            </h2>
                            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                              {stage.summary}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="relative mt-6 grid gap-4 md:grid-cols-3">
                        {stage.mechanics.map((item) => (
                          <div
                            key={item.heading}
                            className="rounded-xl border border-white/[0.09] bg-black/25 p-4"
                          >
                            <div className="flex items-start gap-2">
                              <CheckCircle2
                                className="mt-0.5 h-4 w-4 shrink-0 text-[#34d399]"
                                aria-hidden="true"
                              />
                              <h3 className="text-sm font-semibold text-foreground">
                                {item.heading}
                              </h3>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                              {item.detail}
                            </p>
                          </div>
                        ))}
                      </div>

                      <p className="relative mt-5 border-l-2 border-accent/60 pl-4 text-xs leading-relaxed text-foreground/90 sm:text-sm">
                        {stage.callout}
                      </p>
                    </GlassSpotlight>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </section>

        {/* Evidence Labels Guide */}
        <section
          id="evidence-guide"
          className="border-t border-white/[0.07] py-16 sm:py-20 scroll-mt-20"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#38bdf8]">
                Evidence labels guide
              </p>
              <h2 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
                Four labels, one rule: no proof, no Confirmed
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Every badge pairs an icon with text so status never relies on
                color alone. Here is how each label works on the Crumb &amp;
                Hearth Bakery example.
              </p>
            </ScrollReveal>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {EVIDENCE_GUIDE.map((item, idx) => (
                <ScrollReveal key={item.status} delayMs={idx * 50}>
                  <div className="glass-panel flex h-full flex-col gap-3 rounded-2xl p-5">
                    <div>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="text-sm font-medium leading-relaxed text-foreground">
                      {item.rule}
                    </p>
                    <p className="mt-auto border-t border-white/[0.08] pt-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      <span className="font-medium text-foreground/80">
                        Bakery example:{" "}
                      </span>
                      {item.bakeryExample}
                    </p>
                  </div>
                </ScrollReveal>
              ))}
            </div>

            {/* Effort Labels Strip */}
            <ScrollReveal delayMs={100} className="mt-8">
              <div className="glass-panel rounded-2xl p-5 sm:p-6">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Question effort labels
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  {EFFORT_LABELS.map((effort) => (
                    <div key={effort.label} className="space-y-2">
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium",
                          effort.style
                        )}
                      >
                        {effort.label}
                      </span>
                      <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        {effort.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Guardrails & Privacy */}
        <section
          id="guardrails"
          className="border-t border-white/[0.07] py-16 sm:py-20 scroll-mt-20"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="flex items-center gap-2 text-[#34d399]">
                <Lock className="h-4 w-4" aria-hidden="true" />
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em]">
                  Guardrails &amp; privacy
                </p>
              </div>
              <h2 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
                Built so AI helps without silently making promises
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                The model suggests possibilities; deterministic code verifies
                evidence and enforces version locks.
              </p>
            </ScrollReveal>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {GUARDRAILS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <ScrollReveal key={item.title} delayMs={idx * 45}>
                    <div className="glass-panel flex h-full items-start gap-3.5 rounded-2xl p-5">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.06] text-[#c5bdff]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-foreground sm:text-base">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom Actions */}
        <section className="px-4 pb-20 sm:px-6 lg:px-8">
          <ScrollReveal className="mx-auto max-w-4xl">
            <GlassSpotlight className="rounded-3xl p-8 text-center sm:p-12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-accent/20 via-cyan/8 to-transparent"
              />
              <h2 className="relative font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
                Ready to see it on a real request?
              </h2>
              <p className="relative mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
                Paste your own client message or walk through the fictional
                Crumb &amp; Hearth Bakery chat from intake to v2 change diff.
              </p>
              <div className="relative mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/new"
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "w-full sm:w-auto"
                  )}
                >
                  Start a brief
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/new?demo=bakery"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "w-full sm:w-auto"
                  )}
                >
                  Try bakery demo
                </Link>
              </div>
            </GlassSpotlight>
          </ScrollReveal>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
