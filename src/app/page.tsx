import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  FileCheck2,
  FileDiff,
  Lock,
  MessageSquareQuote,
  Quote,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { JourneyPreview } from "@/components/journey-preview";
import { GlassSpotlight } from "@/components/glass-spotlight";
import { ScrollReveal } from "@/components/scroll-reveal";
import { buttonVariants } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    number: "01",
    title: "Paste and clean",
    description:
      "Drop in a messy paragraph or multi-speaker chat. BriefReady strips timestamps and normalizes speakers while keeping every exact client word.",
    icon: MessageSquareQuote,
    span: "lg:col-span-2",
    accent: "from-[#8b7cff]/20 to-transparent",
  },
  {
    number: "02",
    title: "Compare three plans",
    description:
      "The Three Builders Test explores three plausible interpretations, flags vague terms, and verifies quotes against client messages.",
    icon: Sparkles,
    span: "lg:col-span-2",
    accent: "from-[#38bdf8]/18 to-transparent",
  },
  {
    number: "03",
    title: "Client answers on a phone",
    description:
      "Share a clean link with up to seven ranked questions. Tap choices, flag misunderstandings, or leave items open to decide later.",
    icon: ClipboardCheck,
    span: "lg:col-span-2",
    accent: "from-[#34d399]/16 to-transparent",
  },
  {
    number: "04",
    title: "Lock v1 and track changes",
    description:
      "Approval locks a read-only summary with five sections. Later requests become a v2 draft with a visible diff and manual effort note.",
    icon: FileDiff,
    span: "lg:col-span-2",
    accent: "from-[#fbbf24]/16 to-transparent",
  },
];

const RECEIPT_SECTIONS = [
  {
    title: "Confirmed Scope",
    description: "Agreed work linked to the exact client quote or selected answer.",
  },
  {
    title: "Not Included in v1",
    description: "Options left out of this version so expectations stay honest.",
  },
  {
    title: "Open Decisions",
    description: "Questions the client intentionally chose to decide later.",
  },
  {
    title: "Who Provides What",
    description: "Clear owners for photos, menu text, logo, domain, and accounts.",
  },
  {
    title: "What Done Looks Like",
    description: "Plain-language completion checks both sides can verify.",
  },
];

const EVIDENCE_ITEMS = [
  {
    status: "confirmed" as const,
    text: "Supported by an explicit client statement or answer.",
  },
  {
    status: "unclear" as const,
    text: "The wording has more than one plausible interpretation.",
  },
  {
    status: "missing" as const,
    text: "A relevant decision has no answer yet.",
  },
  {
    status: "silent_assumption" as const,
    text: "A shared assumption across plans that still needs confirmation.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader activePath="/" />

      <main id="main-content" className="flex-1">
        {/* Hero */}
        <section className="relative pt-10 pb-16 sm:pt-16 sm:pb-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="relative mx-auto max-w-3xl text-center">
              {/* Floating decorative glass chips (desktop only) */}
              <div
                aria-hidden="true"
                className="animate-float hidden xl:flex absolute -left-48 top-12 w-52 flex-col gap-1.5 rounded-2xl glass-panel p-3.5 text-left"
              >
                <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#34d399]">
                  <Quote className="h-3 w-3" />
                  Quote verified
                </span>
                <p className="font-mono text-[11px] text-foreground/90 leading-snug">
                  “definitely need pickup orders from our Pune shop”
                </p>
              </div>

              <div
                aria-hidden="true"
                style={{ animationDelay: "1.4s" }}
                className="animate-float hidden xl:flex absolute -right-48 top-28 w-48 flex-col gap-1.5 rounded-2xl glass-panel p-3.5 text-left"
              >
                <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#b5abff]">
                  <Lock className="h-3 w-3" />
                  Snapshot v1
                </span>
                <p className="text-[11px] text-muted-foreground leading-snug">
                  Read-only record · Approved before build starts
                </p>
              </div>

              <div className="animate-rise inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-65" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                </span>
                <ShieldCheck className="h-3.5 w-3.5 text-[#a79bff]" aria-hidden="true" />
                <span>NovaNexus · MeetAndHack BuildX</span>
              </div>

              <h1 className="animate-rise-delay-1 mt-7 font-serif text-5xl leading-[1.03] tracking-tight text-foreground sm:text-6xl lg:text-[78px]">
                Every requirement
                <br className="hidden sm:block" /> has a{" "}
                <span className="italic text-shimmer pr-1">receipt.</span>
              </h1>

              <p className="animate-rise-delay-2 mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Turn scattered client chats into a luminous, evidence-backed
                scope both sides can understand and approve. Every confirmed
                item links back to the client&apos;s own words.
              </p>

              <div className="animate-rise-delay-2 mt-9 flex flex-col items-stretch justify-center gap-3.5 sm:flex-row sm:items-center">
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
            </div>

            {/* Animated 3-node Evidence Pipeline */}
            <ScrollReveal className="mx-auto mt-14 max-w-4xl">
              <div className="grid items-center gap-3 md:grid-cols-[1fr_76px_1.15fr_76px_1fr]">
                <div className="glass-panel rounded-2xl p-4 text-center">
                  <div className="mx-auto mb-2 inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/12 bg-white/[0.06] text-[#fbbf24]">
                    <MessageSquareQuote className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                    Input
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-foreground">
                    Raw client chat
                  </p>
                </div>

                <div className="hidden md:block pipeline-track" aria-hidden="true" />

                <div className="glass-panel rounded-2xl border-accent/35 bg-accent-soft/45 p-4 text-center shadow-[0_0_40px_-14px_rgba(139,124,255,0.55)]">
                  <div className="mx-auto mb-2 inline-flex h-8 w-8 items-center justify-center rounded-xl border border-accent/40 bg-accent-soft text-[#b8aeff]">
                    <Cpu className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#c5bdff]">
                    Evidence Engine
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-foreground">
                    3 plans + exact quote checks
                  </p>
                </div>

                <div
                  className="hidden md:block pipeline-track pipeline-track-delay"
                  aria-hidden="true"
                />

                <div className="glass-panel rounded-2xl p-4 text-center">
                  <div className="mx-auto mb-2 inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/12 bg-white/[0.06] text-[#34d399]">
                    <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                    Output
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-foreground">
                    Locked v1 &amp; v2 diff
                  </p>
                </div>
              </div>
            </ScrollReveal>

            {/* Interactive Journey Preview */}
            <ScrollReveal
              delayMs={80}
              className="mx-auto mt-10 max-w-4xl scroll-mt-24"
            >
              <div id="journey">
                <JourneyPreview />
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* How it works — Animated Glass Bento Grid */}
        <section
          id="how-it-works"
          className="border-t border-white/[0.07] py-20 sm:py-24 scroll-mt-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <ScrollReveal className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#a79bff]">
                How it works
              </p>
              <h2 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-5xl">
                From vague chat to locked scope in four clear steps
              </h2>
              <p className="mt-3 text-base text-muted-foreground leading-relaxed">
                AI suggests interpretations. Code checks quotes and tracks
                versions. You review, and your client approves.
              </p>
            </ScrollReveal>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <ScrollReveal
                    key={step.number}
                    delayMs={index * 70}
                    className={step.span}
                  >
                    <GlassSpotlight lift className="h-full p-6 sm:p-7">
                      <div
                        aria-hidden="true"
                        className={cn(
                          "pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b opacity-80",
                          step.accent
                        )}
                      />
                      <div className="relative flex items-center justify-between">
                        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.07] text-[#c5bdff] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                          STEP {step.number}
                        </span>
                      </div>
                      <h3 className="relative mt-6 text-xl font-semibold tracking-tight text-foreground">
                        {step.title}
                      </h3>
                      <p className="relative mt-2 text-sm text-muted-foreground leading-relaxed">
                        {step.description}
                      </p>
                    </GlassSpotlight>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Evidence labels + Five receipt sections */}
        <section
          id="evidence"
          className="border-t border-white/[0.07] py-20 sm:py-24 scroll-mt-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-2">
              <ScrollReveal>
                <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#38bdf8]">
                  Evidence labels
                </p>
                <h2 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
                  Built to catch guesses before code is written
                </h2>
                <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
                  Every point carries both an icon and a plain-language label so
                  nothing is left implied or hidden in color alone.
                </p>

                <ul className="mt-7 space-y-3">
                  {EVIDENCE_ITEMS.map((item) => (
                    <li
                      key={item.status}
                      className="glass-panel flex flex-col gap-2 rounded-2xl p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/20 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <StatusBadge status={item.status} />
                      <span className="text-sm text-muted-foreground sm:text-right">
                        {item.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </ScrollReveal>

              <ScrollReveal delayMs={100}>
                <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#34d399]">
                  What the client receives
                </p>
                <h2 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
                  A shared record with five plain sections
                </h2>
                <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
                  Export as Markdown or copy a WhatsApp-ready summary directly
                  from any approved version.
                </p>

                <GlassSpotlight className="mt-7 p-5 sm:p-6">
                  <ul className="divide-y divide-white/[0.08]">
                    {RECEIPT_SECTIONS.map((section) => (
                      <li
                        key={section.title}
                        className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0 transition-transform duration-200 hover:translate-x-1"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#34d399]"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-sm font-semibold text-foreground">
                            {section.title}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {section.description}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </GlassSpotlight>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* Bottom Glass CTA */}
        <section className="px-4 pb-20 sm:px-6 lg:px-8">
          <ScrollReveal className="mx-auto max-w-5xl">
            <GlassSpotlight className="rounded-3xl p-8 text-center sm:p-14">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-accent/20 via-cyan/8 to-transparent"
              />
              <h2 className="relative font-serif text-3xl tracking-tight text-foreground sm:text-5xl">
                Try it on your next client message
              </h2>
              <p className="relative mx-auto mt-3 max-w-lg text-sm sm:text-base text-muted-foreground leading-relaxed">
                Start with your own chat excerpt or load the fictional Crumb
                &amp; Hearth Bakery conversation to experience the full flow.
              </p>
              <div className="relative mt-8 flex flex-col items-stretch justify-center gap-3.5 sm:flex-row sm:items-center">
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
