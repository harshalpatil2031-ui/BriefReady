"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface GlassSpotlightProps extends React.HTMLAttributes<HTMLDivElement> {
  lift?: boolean;
}

/**
 * Interactive glass card with cursor-reactive specular spotlight & luminous rim highlight.
 */
export const GlassSpotlight = React.forwardRef<HTMLDivElement, GlassSpotlightProps>(
  ({ className, lift = false, onMouseMove, onMouseLeave, ...props }, ref) => {
    const innerRef = React.useRef<HTMLDivElement | null>(null);

    const setRef = (node: HTMLDivElement | null) => {
      innerRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    };

    const handleMove = (event: React.MouseEvent<HTMLDivElement>) => {
      const el = innerRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        el.style.setProperty("--my", `${event.clientY - rect.top}px`);
        el.style.setProperty("--spot-opacity", "1");
      }
      onMouseMove?.(event);
    };

    const handleLeave = (event: React.MouseEvent<HTMLDivElement>) => {
      const el = innerRef.current;
      if (el) {
        el.style.setProperty("--spot-opacity", "0");
      }
      onMouseLeave?.(event);
    };

    return (
      <div
        ref={setRef}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className={cn(
          "glass-panel glass-spotlight rounded-2xl",
          lift && "hover:-translate-y-1",
          className
        )}
        {...props}
      />
    );
  }
);
GlassSpotlight.displayName = "GlassSpotlight";
