import { ArrowRight, Layers3 } from "lucide-react";
import Link from "next/link";

const PLANS = [
  {
    name: "Quick Launch", effort: "Fastest", subtitle: "A simple booking enquiry",
    items: ["Service information", "Booking enquiry form", "Manual confirmation"],
  },
  {
    name: "Standard", effort: "Standard", subtitle: "A self-service booking flow",
    items: ["Available time slots", "Online booking form", "Email confirmations"],
    featured: true,
  },
  {
    name: "Full Service", effort: "Adds time/cost", subtitle: "A complete booking platform",
    items: ["Online payments", "Rescheduling and cancellation", "Automated reminders"],
  },
];

export function ThreeBuildersPreview() {
  return (
    <section id="three-builders" className="scroll-mt-24 border-t border-white/[0.07] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-3">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#b8aaff]">Core feature</p>
          <h2 className="font-serif text-4xl tracking-tight text-foreground sm:text-5xl">The Three Builders Test</h2>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">One request can lead to very different projects. Compare three plausible interpretations, see what changes, and choose a starting point for client discussion.</p>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Layers3 size={17} className="text-accent" aria-hidden="true" />
          <span>Illustrative example · Booking platform</span>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {PLANS.map((plan, index) => (
            <article key={plan.name} className={plan.featured
              ? "rounded-2xl border border-accent/55 bg-accent-soft/70 p-6 shadow-[0_0_36px_-18px_rgba(139,124,255,0.55)]"
              : "glass-panel rounded-2xl p-6"}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-muted-foreground">PLAN 0{index + 1}</span>
                <span className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-xs font-semibold text-foreground">{plan.effort}</span>
              </div>
              <h3 className="mt-5 text-2xl font-semibold tracking-tight text-foreground">{plan.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{plan.subtitle}</p>
              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Deliverables</p>
                <ul className="mt-3 space-y-2.5 text-sm text-foreground">
                  {plan.items.map((item) => <li key={item} className="flex items-start gap-2.5"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />{item}</li>)}
                </ul>
              </div>
            </article>
          ))}
        </div>
        <Link href="/new" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#c5baff] hover:text-white">
          Compare your own brief in Live mode <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
