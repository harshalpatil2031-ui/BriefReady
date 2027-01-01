import {
  AlertCircle,
  CheckCircle2,
  EyeOff,
  HelpCircle,
} from "lucide-react";
import {
  EVIDENCE_STATUS_META,
  type EvidenceStatus,
} from "@/lib/contract";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<EvidenceStatus, string> = {
  confirmed:
    "bg-confirmed-bg border-confirmed-border text-confirmed-text shadow-[0_0_16px_-6px_rgba(52,211,153,0.45)]",
  unclear:
    "bg-unclear-bg border-unclear-border text-unclear-text shadow-[0_0_16px_-6px_rgba(251,191,36,0.4)]",
  missing:
    "bg-missing-bg border-missing-border text-missing-text shadow-[0_0_16px_-6px_rgba(251,113,133,0.42)]",
  silent_assumption:
    "bg-assumption-bg border-assumption-border text-assumption-text",
};

const STATUS_ICON: Record<EvidenceStatus, typeof CheckCircle2> = {
  confirmed: CheckCircle2,
  unclear: HelpCircle,
  missing: AlertCircle,
  silent_assumption: EyeOff,
};

interface StatusBadgeProps {
  status: EvidenceStatus;
  className?: string;
}

/**
 * Displays an evidence label with icon, text, and subtle dark-glass glow.
 */
export function StatusBadge({ status, className }: StatusBadgeProps) {
  const Icon = STATUS_ICON[status];
  const meta = EVIDENCE_STATUS_META[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap backdrop-blur-md transition-transform duration-200 hover:scale-[1.03]",
        STATUS_STYLE[status],
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
