"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  hue: string;
}

const COLORS = [
  "165, 148, 255", // bright violet
  "56, 189, 248",  // electric cyan
  "110, 231, 183", // emerald receipt mint
  "244, 114, 182", // subtle aurora rose
  "241, 245, 249", // crisp starlight
];

/**
 * Dynamic full-viewport living background (rendered at z-0 behind z-10 app content):
 * - Rich drifting aurora ribbons & animated blueprint grid
 * - Interactive canvas constellation field with cursor filaments
 * - Smoothly eased cursor-following light aura
 */
export function AmbientBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const mouse = { x: width * 0.5, y: height * 0.35, active: false };
    const aura = { x: width * 0.5, y: height * 0.35 };

    const particles: Particle[] = [];
    const countForSize = () =>
      Math.min(100, Math.max(48, Math.floor((width * height) / 16000)));

    const seed = () => {
      particles.length = 0;
      const total = countForSize();
      for (let i = 0; i < total; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.42,
          vy: (Math.random() - 0.5) * 0.36 - 0.08,
          r: Math.random() * 2.1 + 0.8,
          alpha: Math.random() * 0.6 + 0.32,
          twinkleSpeed: Math.random() * 0.032 + 0.012,
          twinklePhase: Math.random() * Math.PI * 2,
          hue: COLORS[Math.floor(Math.random() * COLORS.length)],
        });
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const onLeave = () => {
      mouse.active = false;
    };

    resize();

    const drawFrame = (staticOnly = false) => {
      ctx.clearRect(0, 0, width, height);

      // Smoothly ease cursor aura
      aura.x += (mouse.x - aura.x) * 0.09;
      aura.y += (mouse.y - aura.y) * 0.09;
      if (auraRef.current && !staticOnly) {
        auraRef.current.style.transform = `translate3d(${aura.x - 300}px, ${aura.y - 300}px, 0)`;
      }

      // Update & draw glowing particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!staticOnly) {
          p.x += p.vx;
          p.y += p.vy;
          p.twinklePhase += p.twinkleSpeed;

          // Subtle magnetic pull toward cursor
          if (mouse.active) {
            const dx = mouse.x - p.x;
            const dy = mouse.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0 && dist < 210) {
              const force = (1 - dist / 210) * 0.018;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          p.vx *= 0.992;
          p.vy *= 0.992;

          if (p.x < -14) p.x = width + 14;
          if (p.x > width + 14) p.x = -14;
          if (p.y < -14) p.y = height + 14;
          if (p.y > height + 14) p.y = -14;
        }

        const twinkle = 0.55 + 0.45 * Math.sin(p.twinklePhase);
        const a = p.alpha * twinkle;

        // Soft outer halo
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3.4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue}, ${(a * 0.22).toFixed(3)})`;
        ctx.fill();

        // Crisp glowing core
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue}, ${Math.min(1, a).toFixed(3)})`;
        ctx.fill();
      }

      // Draw luminous constellation filaments
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 18500) {
            const opacity = (1 - distSq / 18500) * 0.28;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(165, 148, 255, ${opacity.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        // Connect nearby stars to cursor
        if (mouse.active) {
          const dx = mouse.x - a.x;
          const dy = mouse.y - a.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 34000) {
            const opacity = (1 - distSq / 34000) * 0.45;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${opacity.toFixed(3)})`;
            ctx.lineWidth = 1.05;
            ctx.stroke();
          }
        }
      }
    };

    if (prefersReduced) {
      drawFrame(true);
      return;
    }

    const loop = () => {
      if (!document.hidden) {
        drawFrame(false);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#060812]"
    >
      {/* Subtle drifting blueprint grid */}
      <div className="absolute inset-0 paper-grid opacity-90" />

      {/* Vivid morphing aurora ribbons */}
      <div
        className="orb-a absolute -top-44 -left-24 h-[620px] w-[620px] rounded-full blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, rgba(139, 124, 255, 0.48) 0%, rgba(109, 94, 245, 0.2) 44%, transparent 72%)",
        }}
      />
      <div
        className="orb-b absolute top-8 -right-28 h-[560px] w-[560px] rounded-full blur-[105px]"
        style={{
          background:
            "radial-gradient(circle, rgba(56, 189, 248, 0.38) 0%, rgba(14, 165, 233, 0.16) 46%, transparent 74%)",
        }}
      />
      <div
        className="orb-c absolute bottom-[-160px] left-1/3 h-[540px] w-[720px] -translate-x-1/2 rounded-full blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, rgba(16, 185, 129, 0.26) 0%, rgba(139, 124, 255, 0.18) 46%, transparent 74%)",
        }}
      />

      {/* Smooth cursor-following aurora spotlight */}
      <div
        ref={auraRef}
        className="hidden md:block absolute left-0 top-0 h-[600px] w-[600px] rounded-full blur-[85px] opacity-85 will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(139, 124, 255, 0.34) 0%, rgba(56, 189, 248, 0.18) 38%, transparent 70%)",
        }}
      />

      {/* Interactive constellation canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Soft top edge darkening so the floating glass dock stays crisp */}
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#060812]/70 to-transparent" />
    </div>
  );
}
