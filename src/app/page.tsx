import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileDiff,
  MessageSquareQuote,
  Sparkles,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { JourneyPreview } from "@/components/journey-preview";
import { ThreeBuildersPreview } from "@/components/three-builders-preview";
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
    text: "Client explicitly requested a product catalogue.",
  },
  {
    status: "unclear" as const,
    text: "“Fast delivery” leaves the delivery time unspecified.",
  },
  {
    status: "missing" as const,
    text: "Product images have not been provided.",
  },
  {
    status: "silent_assumption" as const,
    text: "The plans assume the business already has a domain.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader activePath="/" />

      <main id="main-content" className="flex-1">
        {/* Hero */}
        <section className="relative px-4 pt-12 pb-16 sm:px-6 sm:pt-20 sm:pb-20 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-4xl text-center">
              <h1 className="font-serif text-[clamp(2.65rem,6.2vw,5.4rem)] leading-[1.04] tracking-[-0.045em] text-foreground">
                Turn messy client requests into clear, <span className="text-[#c1b2ff]">agreed project scopes.</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-xl">
                BriefReady identifies unclear requirements, compares possible interpretations and helps clients approve exactly what will be built.
              </p>
              <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                <Link href="/new" className={cn(buttonVariants({ variant: "default", size: "lg" }), "w-full sm:w-auto")}>
                  Try BriefReady <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <a href="#journey" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full sm:w-auto")}>
                  Explore workflow
                </a>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">Live mode · Start with your own client request</p>
            </div>

            <div className="mx-auto mt-12 max-w-3xl rounded-2xl border border-white/10 bg-[#101326]/80 px-5 py-4 sm:mt-14 sm:px-6">
              <p className="text-xs font-semibold uppercase tracking-[0.13em] text-[#b8aaff]">The problem</p>
              <h2 className="mt-2 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">Unclear requests create conflicting project scopes.</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Clients often describe the outcome they want without specifying the details. Builders may interpret the same request differently, making estimates hard to compare and creating disagreements about what was included.
              </p>
              <p className="mt-3 border-l-2 border-accent/60 pl-4 text-sm leading-relaxed text-foreground sm:text-base">
                For example, does “online booking” include payments, rescheduling and reminders? BriefReady helps both sides resolve those questions before work begins.
              </p>
            </div>

            <div id="journey" className="mx-auto mt-12 max-w-5xl scroll-mt-24">
              <div className="mb-5">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#b8aaff]">Product preview</p>
                <h2 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">See a brief become an approved scope</h2>
                <p className="mt-2 text-sm text-muted-foreground sm:text-base">Explore each stage of the fictional bakery example.</p>
              </div>
              <JourneyPreview />
            </div>
          </div>
        </section>

        <ThreeBuildersPreview />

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
                      className="glass-panel flex flex-col gap-2 rounded-2xl p-4 transition-colors duration-200 hover:-translate-y-0.5 hover:border-white/20 sm:flex-row sm:items-center sm:justify-between"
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
