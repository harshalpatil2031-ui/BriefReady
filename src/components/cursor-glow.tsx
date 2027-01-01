"use client";

import { useEffect, useRef } from "react";

export function CursorGlow() {
  const trail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = trail.current;
    if (!container) return;
    const media = window.matchMedia(
      "(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)",
    );
    const sparks = Array.from(container.querySelectorAll<HTMLElement>(".cursor-spark"));
    let index = 0;
    let lastSpark = 0;

    function updateMode() {
      document.documentElement.classList.toggle("glitter-cursor-enabled", media.matches);
      if (!media.matches) sparks.forEach((spark) => spark.getAnimations().forEach((a) => a.cancel()));
    }

    function move(event: PointerEvent) {
      if (!media.matches || event.pointerType !== "mouse" || event.timeStamp - lastSpark < 35) return;
      lastSpark = event.timeStamp;
      const spark = sparks[index++ % sparks.length];
      if (!spark) return;
      spark.getAnimations().forEach((animation) => animation.cancel());
      const drift = (Math.random() - 0.5) * 36;
      const spin = (Math.random() - 0.5) * 140;
      const size = 0.65 + Math.random() * 0.55;
      spark.animate(
        [
          { transform: `translate3d(${event.clientX}px, ${event.clientY}px, 0) scale(${size})`, opacity: 1 },
          { transform: `translate3d(${event.clientX + drift * 0.35}px, ${event.clientY + 8}px, 0) rotate(${spin * 0.35}deg) scale(${size * 0.8})`, opacity: 0.8, offset: 0.35 },
          { transform: `translate3d(${event.clientX + drift}px, ${event.clientY + 28}px, 0) rotate(${spin}deg) scale(0)`, opacity: 0 },
        ],
        { duration: 560, easing: "ease-out" },
      );
    }

    updateMode();
    media.addEventListener("change", updateMode);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      document.documentElement.classList.remove("glitter-cursor-enabled");
      media.removeEventListener("change", updateMode);
      window.removeEventListener("pointermove", move);
      sparks.forEach((spark) => spark.getAnimations().forEach((a) => a.cancel()));
    };
  }, []);

  return (
    <div ref={trail} aria-hidden="true" className="cursor-trail">
      {Array.from({ length: 12 }, (_, index) => <span key={index} className="cursor-spark" />)}
    </div>
  );
}
