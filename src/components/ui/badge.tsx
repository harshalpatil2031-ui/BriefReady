import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap backdrop-blur-md transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-white/12 bg-white/[0.06] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
        accent:
          "border-accent/35 bg-accent-soft text-[#c6beff] shadow-[0_0_16px_-6px_rgba(139,124,255,0.5)]",
        mono: "border-white/12 bg-[#0d101b]/70 font-mono text-[11px] text-muted-foreground",
        warning:
          "border-unclear-border bg-unclear-bg text-unclear-text",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
