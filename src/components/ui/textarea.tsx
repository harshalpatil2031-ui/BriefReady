import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[180px] w-full rounded-xl border border-white/15 bg-[#0c0f19]/65 px-4 py-3.5 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/70 backdrop-blur-md transition-all duration-200 focus:border-accent/80 focus:shadow-[0_0_0_3px_rgba(139,124,255,0.2),0_0_32px_-8px_rgba(56,189,248,0.35)] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
