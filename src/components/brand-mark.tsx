import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
}

/**
 * Distinct BriefReady brand mark: a clean receipt card with a verified check line.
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
      <rect width="32" height="32" rx="8" fill="#1A5C45" />
      <path
        d="M9.5 7.5H22.5V24.5L19.75 22.8L17 24.5L14.25 22.8L11.5 24.5L9.5 23.25V7.5Z"
        fill="#FAF9F6"
      />
      <path
        d="M12.75 12.25H19.25"
        stroke="#1A5C45"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M12.75 16L14.75 18L19.25 13.75"
        stroke="#1A5C45"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
