"use client";

import { useEffect, useRef } from "react";

interface Sparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  rotation: number;
  spin: number;
  color: string;
}

const SPARKLE_COLORS = ["#ffffff", "#c5bdff", "#38bdf8", "#6ee7b7", "#fde68a"];

/**
 * Optimized glittery arrow & stardust sparkles for fine-pointer desktop screens.
 * - Starts/stops its rAF loop on demand (0% CPU when the cursor is idle!)
 * - Renders at 1x CSS pixels with no expensive canvas shadowBlur
 * - Automatically disabled on touch devices and prefers-reduced-motion
 */
export function GlitterCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const arrowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!isFinePointer || prefersReduced) return;

    const canvas = canvasRef.current;
    const arrow = arrowRef.current;
    if (!canvas || !arrow) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let running = false;

    const pos = { x: -100, y: -100 };
    const lastEmit = { x: -100, y: -100 };
    let visible = false;
    let hoveringInteractive = false;
    const sparkles: Sparkle[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    const drawStar = (s: Sparkle, alpha: number) => {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rotation);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;

      const outer = s.size;
      const inner = s.size * 0.34;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const radius = i % 2 === 0 ? outer : inner;
        const angle = (i * Math.PI) / 4;
        const px = Math.cos(angle) * radius;
        const py = Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const startLoop = () => {
      if (running) return;
      running = true;
      rafId = window.requestAnimationFrame(loop);
    };

    const loop = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = sparkles.length - 1; i >= 0; i--) {
        const s = sparkles[i];
        s.life += 1;
        if (s.life >= s.maxLife) {
          sparkles.splice(i, 1);
          continue;
        }
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.025;
        s.rotation += s.spin;

        const progress = s.life / s.maxLife;
        const alpha =
          progress < 0.2 ? progress / 0.2 : 1 - (progress - 0.2) / 0.8;
        drawStar(s, Math.max(0, alpha * 0.92));
      }

      if (sparkles.length > 0) {
        rafId = window.requestAnimationFrame(loop);
      } else {
        running = false;
      }
    };

    const emit = (x: number, y: number, count: number, boost = 1) => {
      for (let i = 0; i < count; i++) {
        if (sparkles.length > 42) sparkles.shift();
        const angle = Math.random() * Math.PI * 2;
        const speed = (Math.random() * 1.1 + 0.25) * boost;
        sparkles.push({
          x: x + (Math.random() - 0.5) * 6,
          y: y + (Math.random() - 0.5) * 6,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.3,
          size: Math.random() * 3.4 + 1.8,
          life: 0,
          maxLife: Math.random() * 20 + 18,
          rotation: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 0.14,
          color:
            SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
        });
      }
      startLoop();
    };

    const onMove = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      visible = true;

      const target = e.target as HTMLElement | null;
      hoveringInteractive = Boolean(
        target?.closest(
          "a, button, [role='tab'], [role='radio'], input, textarea, label"
        )
      );

      // Update arrow transform directly on pointermove (no idle rAF cost)
      arrow.style.opacity = "1";
      arrow.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${hoveringInteractive ? 1.14 : 1})`;

      const moved = Math.hypot(pos.x - lastEmit.x, pos.y - lastEmit.y);
      if (moved > 14) {
        emit(
          pos.x + 2,
          pos.y + 2,
          1,
          hoveringInteractive ? 1.2 : 0.9
        );
        lastEmit.x = pos.x;
        lastEmit.y = pos.y;
      }
    };

    const onDown = (e: PointerEvent) => {
      emit(e.clientX, e.clientY, 7, 1.75);
    };

    const onLeave = () => {
      if (visible) {
        visible = false;
        arrow.style.opacity = "0";
      }
    };

    resize();
    document.documentElement.classList.add("has-glitter-cursor");
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerleave", onLeave);

    return () => {
      document.documentElement.classList.remove("has-glitter-cursor");
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] hidden md:block"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Custom iridescent glittery arrow */}
      <div
        ref={arrowRef}
        style={{ opacity: 0 }}
        className="absolute left-0 top-0 -ml-[2px] -mt-[2px] will-change-transform transition-opacity duration-150"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient
              id="glitter-arrow-grad"
              x1="2"
              y1="2"
              x2="19"
              y2="20"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor="#C5BDFF" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          <path
            d="M4 3L18.5 11.2L11.6 13.1L8.9 19.8L4 3Z"
            fill="url(#glitter-arrow-grad)"
            stroke="#FFFFFF"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <circle cx="7.5" cy="7.5" r="0.9" fill="#FFFFFF" />
        </svg>
      </div>
    </div>
  );
}
