import * as React from "react";
import { cn } from "@/lib/utils";

interface GlassSpotlightProps extends React.HTMLAttributes<HTMLDivElement> {
  lift?: boolean;
}

export const GlassSpotlight = React.forwardRef<HTMLDivElement, GlassSpotlightProps>(
  ({ className, lift = false, ...props }, ref) => (
    <div ref={ref} className={cn("glass-panel rounded-2xl", lift && "hover:border-border-strong", className)} {...props} />
  )
);
GlassSpotlight.displayName = "GlassSpotlight";
