import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileDiff,
  MessageSquareQuote,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { JourneyPreview } from "@/components/journey-preview";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    number: "01",
    title: "Paste and clean",
    description:
      "Drop in a messy paragraph or multi-speaker chat. BriefReady removes timestamps and normalizes speakers while keeping exact client words.",
    icon: MessageSquareQuote,
  },
  {
    number: "02",
    title: "Compare three plans",
    description:
      "The Three Builders Test explores three plausible interpretations, flags vague words, and checks every quote against client messages.",
    icon: Sparkles,
  },
  {
    number: "03",
    title: "Client answers on a phone",
    description:
      "Share a simple link with up to seven ranked questions. Clients can tap choices, flag misunderstandings, or choose to decide later.",
    icon: ClipboardCheck,
  },
  {
    number: "04",
    title: "Lock v1 and track changes",
    description:
      "Approval locks a read-only summary with five clear sections. Later requests become a v2 draft with a visible diff and manual effort note.",
    icon: FileDiff,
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
        <section className="relative overflow-hidden border-b border-border paper-grid">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <div className="mx-auto max-w-3xl text-center animate-rise">
              <p className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface px-3.5 py-1 text-xs font-medium text-muted-foreground shadow-xs">
                <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                NovaNexus · MeetAndHack BuildX
              </p>

              <h1 className="mt-6 font-serif text-5xl leading-[1.06] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
                Every requirement
                <br className="hidden sm:block" /> has a{" "}
                <span className="italic text-accent">receipt.</span>
              </h1>

              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Turn scattered client chats into a clear, evidence-backed scope
                both sides can understand and approve. Every confirmed item
                links back to the client&apos;s own words.
              </p>

              <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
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

            {/* Interactive journey preview near the top */}
            <div
              id="journey"
              className="mx-auto mt-12 max-w-4xl animate-rise-delay-1 scroll-mt-24"
            >
              <JourneyPreview />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="border-b border-border bg-surface py-16 sm:py-20 scroll-mt-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
                How it works
              </p>
              <h2 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
                From vague chat to locked scope in four clear steps
              </h2>
              <p className="mt-3 text-base text-muted-foreground leading-relaxed">
                AI suggests interpretations. Code checks quotes and tracks
                versions. You review, and your client approves.
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <Card key={step.number} className="bg-background/70">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-accent">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="font-mono text-xs text-muted-foreground">
                          {step.number}
                        </span>
                      </div>
                      <CardTitle className="pt-3">{step.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {step.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Evidence labels + Five sections */}
        <section id="evidence" className="py-16 sm:py-20 scroll-mt-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-2">
              {/* Four evidence labels */}
              <div>
                <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
                  Evidence labels
                </p>
                <h2 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
                  Built to catch guesses before code is written
                </h2>
                <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
                  Every point carries both an icon and a plain-language label so
                  nothing is left implied or hidden in color alone.
                </p>

                <ul className="mt-6 space-y-3">
                  {EVIDENCE_ITEMS.map((item) => (
                    <li
                      key={item.status}
                      className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <StatusBadge status={item.status} />
                      <span className="text-sm text-muted-foreground sm:text-right">
                        {item.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Five receipt sections */}
              <div>
                <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
                  What the client receives
                </p>
                <h2 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
                  A shared record with five plain sections
                </h2>
                <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
                  Export as Markdown or copy a WhatsApp-ready summary directly
                  from any approved version.
                </p>

                <div className="mt-6 rounded-2xl border border-border-strong bg-surface p-5 sm:p-6">
                  <ul className="divide-y divide-border">
                    {RECEIPT_SECTIONS.map((section) => (
                      <li
                        key={section.title}
                        className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-accent"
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
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="border-t border-border bg-accent-soft/55 py-14 sm:py-16">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
            <h2 className="font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
              Try it on your next client message
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm sm:text-base text-muted-foreground leading-relaxed">
              Start with your own chat excerpt or load the fictional Crumb &amp;
              Hearth Bakery conversation to see the flow immediately.
            </p>
            <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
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
                  "w-full sm:w-auto bg-surface"
                )}
              >
                Try bakery demo
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
