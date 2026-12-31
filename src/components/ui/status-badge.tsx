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
    "bg-confirmed-bg border-confirmed-border text-confirmed-text",
  unclear: "bg-unclear-bg border-unclear-border text-unclear-text",
  missing: "bg-missing-bg border-missing-border text-missing-text",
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
 * Displays an evidence label with both icon and text so status never relies on color alone.
 */
export function StatusBadge({ status, className }: StatusBadgeProps) {
  const Icon = STATUS_ICON[status];
  const meta = EVIDENCE_STATUS_META[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        STATUS_STYLE[status],
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
