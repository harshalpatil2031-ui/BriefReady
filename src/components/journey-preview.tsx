"use client";

import { useState } from "react";
import {
  CheckCircle2,
  FileCheck2,
  MessageSquareText,
  Scale,
  Smartphone,
} from "lucide-react";
import { GlassSpotlight } from "./glass-spotlight";
import { StatusBadge } from "./ui/status-badge";
import { Badge } from "./ui/badge";
import { cn } from "@/lib/utils";

type StageId = "request" | "evidence" | "choices" | "approved";

const STAGES: {
  id: StageId;
  step: string;
  label: string;
  icon: typeof MessageSquareText;
  caption: string;
}[] = [
  {
    id: "request",
    step: "01",
    label: "Messy request",
    icon: MessageSquareText,
    caption:
      "Paste a scattered chat. Timestamps are cleaned while exact client wording stays intact.",
  },
  {
    id: "evidence",
    step: "02",
    label: "Checked evidence",
    icon: Scale,
    caption:
      "Every point links back to an exact client quote—or gets flagged before work starts.",
  },
  {
    id: "choices",
    step: "03",
    label: "Client choices",
    icon: Smartphone,
    caption:
      "Your client taps clear options on their phone or chooses to decide later.",
  },
  {
    id: "approved",
    step: "04",
    label: "Approved scope",
    icon: FileCheck2,
    caption:
      "Both sides get a locked v1 receipt with five plain-language sections.",
  },
];

export function JourneyPreview() {
  const [active, setActive] = useState<StageId>("evidence");
  const current = STAGES.find((s) => s.id === active) ?? STAGES[0];
  const activeIndex = STAGES.findIndex((s) => s.id === active);

  return (
    <GlassSpotlight className="rounded-3xl">
      {/* Window chrome + stage tabs */}
      <div className="border-b border-white/[0.08] bg-white/[0.02] px-3 pt-3 sm:px-5">
        <div className="mb-3 flex items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Crumb &amp; Hearth Bakery · Fictional sample</span>
          </div>
          <Badge variant={active === "approved" ? "accent" : "mono"}>
            {active === "approved" ? "v1 · Locked" : "Draft review"}
          </Badge>
        </div>

        <div
          className="relative flex gap-1.5 overflow-x-auto pb-3 sm:grid sm:grid-cols-4 sm:gap-2"
          role="tablist"
          aria-label="BriefReady product journey preview"
        >
          {/* Smooth desktop sliding pill */}
          <span
            aria-hidden="true"
            style={{
              width: "calc((100% - 1.5rem) / 4)",
              transform: `translateX(calc(${activeIndex} * (100% + 0.5rem)))`,
            }}
            className="pointer-events-none hidden sm:block absolute top-0 bottom-3 left-0 rounded-xl border border-accent/40 bg-accent-soft/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_0_24px_-10px_rgba(139,124,255,0.65)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />

          {STAGES.map((stage) => {
            const Icon = stage.icon;
            const isSelected = stage.id === active;
            return (
              <button
                key={stage.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                aria-controls={`panel-${stage.id}`}
                id={`tab-${stage.id}`}
                onClick={() => setActive(stage.id)}
                className={cn(
                  "relative z-10 flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-colors duration-200 cursor-pointer sm:text-[13px] sm:border-transparent",
                  isSelected
                    ? "border-accent/40 bg-accent-soft text-foreground sm:bg-transparent"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                <span
                  className={cn(
                    "font-mono text-[11px] transition-colors",
                    isSelected
                      ? "text-[#b8aeff] font-semibold"
                      : "text-muted-foreground"
                  )}
                >
                  {stage.step}
                </span>
                <Icon
                  className={cn(
                    "h-3.5 w-3.5 shrink-0 transition-colors",
                    isSelected ? "text-[#38bdf8]" : "text-muted-foreground"
                  )}
                  aria-hidden="true"
                />
                <span className="whitespace-nowrap">{stage.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated active panel */}
      <div
        key={active}
        id={`panel-${active}`}
        role="tabpanel"
        aria-labelledby={`tab-${active}`}
        className="animate-panel-swap p-4 sm:p-6 min-h-[276px]"
      >
        <p className="mb-4 text-sm text-muted-foreground">{current.caption}</p>

        {active === "request" && (
          <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#070912]/70 p-4 font-mono text-xs leading-relaxed">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Ananya · Client
              </p>
              <p className="text-foreground">
                Hey! We want a{" "}
                <mark className="rounded border border-unclear-border bg-unclear-bg px-1 py-0.5 text-unclear-text">
                  modern
                </mark>{" "}
                website for Crumb &amp; Hearth Bakery so people can find us and
                order cakes{" "}
                <mark className="rounded border border-unclear-border bg-unclear-bg px-1 py-0.5 text-unclear-text">
                  quickly
                </mark>
                .
              </p>
            </div>
            <div className="border-t border-white/[0.07] pt-3 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Rohan · Builder
              </p>
              <p className="text-foreground">
                Nice! I can add a full online checkout with Razorpay and delivery
                tracking too.
              </p>
            </div>
            <div className="border-t border-white/[0.07] pt-3 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Ananya · Client
              </p>
              <p className="text-foreground">
                Oh we definitely need pickup orders from our Pune shop. Not sure
                about delivery yet.
              </p>
            </div>
          </div>
        )}

        {active === "evidence" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.09] bg-[#070912]/60 p-4 space-y-2 transition-colors hover:border-confirmed-border/60">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-foreground">
                  Shop pickup orders
                </span>
                <StatusBadge status="confirmed" />
              </div>
              <blockquote className="border-l-2 border-confirmed-border pl-2.5 font-mono text-[11px] text-muted-foreground">
                “Oh we definitely need pickup orders from our Pune shop.”
              </blockquote>
            </div>

            <div className="rounded-2xl border border-white/[0.09] bg-[#070912]/60 p-4 space-y-2 transition-colors hover:border-unclear-border/60">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-foreground">
                  Online payment checkout
                </span>
                <StatusBadge status="unclear" />
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Suggested by builder only. Not confirmed by the client.
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.09] bg-[#070912]/60 p-4 space-y-2 transition-colors hover:border-missing-border/60">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-foreground">
                  Delivery zones &amp; fees
                </span>
                <StatusBadge status="missing" />
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Client replied: “Not sure about delivery yet.”
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.09] bg-[#070912]/60 p-4 space-y-2 transition-colors hover:border-white/25">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-foreground">
                  Domain &amp; copy owner
                </span>
                <StatusBadge status="silent_assumption" />
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                All plans assume someone handles domain setup and menu text.
              </p>
            </div>
          </div>
        )}

        {active === "choices" && (
          <div className="mx-auto max-w-md rounded-2xl border border-white/[0.1] bg-[#070912]/70 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Question 1 of 3</span>
              <span>No login required</span>
            </div>
            <p className="text-sm font-semibold text-foreground">
              How should customers place cake orders in v1?
            </p>
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-xs transition-colors hover:bg-white/[0.06]">
                <span className="font-medium text-foreground">
                  Inquiry form (WhatsApp/email)
                </span>
                <Badge>Fastest</Badge>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-accent/60 bg-accent-soft px-3.5 py-2.5 text-xs shadow-[0_0_24px_-10px_rgba(139,124,255,0.65)]">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#a296ff]" aria-hidden="true" />
                  Pickup order request
                </span>
                <Badge variant="accent">Standard</Badge>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-xs transition-colors hover:bg-white/[0.06]">
                <span className="font-medium text-foreground">
                  Online payment checkout
                </span>
                <Badge variant="warning">Adds time/cost</Badge>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-1 text-xs text-muted-foreground">
              <span className="underline decoration-dotted">Not sure / Decide later</span>
              <span aria-hidden="true">·</span>
              <span className="underline decoration-dotted">
                That&apos;s not what I meant
              </span>
            </div>
          </div>
        )}

        {active === "approved" && (
          <div className="space-y-3 rounded-2xl border border-white/[0.1] bg-[#070912]/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 receipt-edge">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Approved scope · v1
                </p>
                <p className="text-xs text-muted-foreground">
                  Read-only record approved by Ananya (typed name, not a legal e-signature)
                </p>
              </div>
              <StatusBadge status="confirmed" />
            </div>

            <div className="grid gap-2.5 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3">
                <p className="font-semibold text-foreground mb-1">Confirmed Scope</p>
                <p className="text-muted-foreground">
                  Menu gallery, Pune shop pickup requests, editable prices.
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3">
                <p className="font-semibold text-foreground mb-1">
                  Not Included in v1
                </p>
                <p className="text-muted-foreground">
                  Online card/UPI checkout and delivery tracking.
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3">
                <p className="font-semibold text-foreground mb-1">Open Decisions</p>
                <p className="text-muted-foreground">
                  Local delivery zones &amp; flat fee (decide later).
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3">
                <p className="font-semibold text-foreground mb-1">
                  Who Provides What
                </p>
                <p className="text-muted-foreground">
                  Client: PDF logo &amp; menu prices. Builder: responsive site.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </GlassSpotlight>
  );
}
