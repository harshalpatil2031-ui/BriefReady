"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { BrandMark } from "./brand-mark";
import { buttonVariants } from "./ui/button";
import { cn } from "@/lib/utils";

type ActivePath = "/" | "/how-it-works" | "/new" | "/review" | "/summary" | "/history";

interface SiteHeaderProps {
  activePath?: ActivePath;
}

const NAV_LINKS: { href: string; label: string; match?: ActivePath }[] = [
  { href: "/#journey", label: "Preview" },
  { href: "/how-it-works", label: "How it works", match: "/how-it-works" },
  { href: "/review", label: "Review", match: "/review" },
  { href: "/summary", label: "Summary", match: "/summary" },
  { href: "/history", label: "History", match: "/history" },
];

/**
 * Floating island glass navbar with scroll-reactive compression and a sliding pill indicator.
 */
export function SiteHeader({ activePath = "/" }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [indicator, setIndicator] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  });

  const navRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const activeIdx = NAV_LINKS.findIndex((item) => item.match === activePath);
  const targetIdx = hoveredIdx !== null ? hoveredIdx : activeIdx;

  const updateIndicator = useCallback((idx: number) => {
    const navEl = navRef.current;
    const itemEl = idx >= 0 ? itemRefs.current[idx] : null;
    if (!navEl || !itemEl) {
      setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const navRect = navEl.getBoundingClientRect();
    const itemRect = itemEl.getBoundingClientRect();
    setIndicator({
      left: itemRect.left - navRect.left,
      width: itemRect.width,
      visible: true,
    });
  }, []);

  useLayoutEffect(() => {
    updateIndicator(targetIdx);
  }, [targetIdx, updateIndicator]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onResize = () => updateIndicator(targetIdx);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [targetIdx, updateIndicator]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 px-3 sm:px-6 transition-all duration-300",
        scrolled ? "pt-2.5 pb-2" : "pt-4 pb-2"
      )}
    >
      <div
        className={cn(
          "glass-dock mx-auto flex max-w-6xl items-center justify-between rounded-full px-3.5 sm:px-5 transition-all duration-300",
          scrolled ? "h-13 shadow-[0_18px_48px_-14px_rgba(0,0,0,0.9)]" : "h-15"
        )}
      >
        {/* Brand */}
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5 rounded-full py-1 pr-2 font-semibold tracking-tight text-foreground"
        >
          <span className="transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3">
            <BrandMark className="h-7 w-7" />
          </span>
          <span className="font-sans text-lg font-semibold tracking-[-0.035em]">BriefReady</span>
        </Link>

        {/* Center nav with animated sliding glass pill */}
        <nav
          ref={navRef}
          aria-label="Primary"
          onMouseLeave={() => setHoveredIdx(null)}
          className="navigation-type relative hidden lg:flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.04] p-1"
        >
          <span
            aria-hidden="true"
            style={{
              transform: `translateX(${indicator.left}px)`,
              width: indicator.width,
              opacity: indicator.visible ? 1 : 0,
            }}
            className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full border border-white/15 bg-white/[0.1] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />

          {NAV_LINKS.map((item, idx) => {
            const isActive = item.match === activePath;
            return (
              <Link
                key={item.href}
                href={item.href}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                onMouseEnter={() => setHoveredIdx(idx)}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx(null)}
                className={cn(
                  "relative z-10 rounded-full px-4 py-2 text-[15px] font-semibold transition-colors duration-200",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="hidden lg:flex items-center gap-2 [&>a]:text-sm">
          {activePath === "/" ? (
            <>
              <Link
                href="/new?demo=bakery"
                className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
              >
                Try demo
              </Link>
              <Link
                href="/new"
                className={cn(buttonVariants({ variant: "default", size: "sm" }))}
              >
                Try BriefReady
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </>
          ) : activePath === "/new" ? (
            <Link
              href="/review"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Open review
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <Link
              href="/new"
              className={cn(buttonVariants({ variant: "default", size: "sm" }))}
            >
              New brief
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-foreground transition-colors hover:bg-white/[0.12] lg:hidden cursor-pointer"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Menu className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Animated mobile glass drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav"
          className="glass-dock animate-nav-drop mx-auto mt-2 max-w-6xl rounded-2xl p-4 lg:hidden"
        >
          <nav aria-label="Mobile" className="navigation-type flex flex-col gap-1.5 text-base">
            {NAV_LINKS.map((item) => {
              const isActive = item.match === activePath;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-3.5 py-2.5 font-medium transition-colors",
                    isActive
                      ? "bg-white/[0.1] text-foreground border border-white/15"
                      : "text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-2 flex flex-col gap-2 border-t border-white/10 pt-3">
              <Link
                href="/new"
                className={cn(buttonVariants({ variant: "default" }), "w-full")}
                onClick={() => setMobileOpen(false)}
              >
                Start a brief
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/new?demo=bakery"
                className={cn(buttonVariants({ variant: "outline" }), "w-full")}
                onClick={() => setMobileOpen(false)}
              >
                Try bakery demo
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
