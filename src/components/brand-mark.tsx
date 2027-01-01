import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
}

/**
 * Distinct BriefReady brand mark styled for the dark AI agent theme.
 */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("h-7 w-7 shrink-0", className)}
    >
      <defs>
        <linearGradient id="br-agent-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8B7CFF" />
          <stop offset="1" stopColor="#38BDF8" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="#131622" />
      <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="7.25" stroke="url(#br-agent-grad)" strokeWidth="1.5" />
      <path
        d="M9.5 7.5H22.5V24.5L19.75 22.8L17 24.5L14.25 22.8L11.5 24.5L9.5 23.25V7.5Z"
        fill="#F2F4F8"
        fillOpacity="0.95"
      />
      <path
        d="M12.75 12.25H19.25"
        stroke="#0F111A"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M12.75 16L14.75 18L19.25 13.75"
        stroke="#6D5EF5"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
