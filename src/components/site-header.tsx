"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { BrandMark } from "./brand-mark";
import { buttonVariants } from "./ui/button";
import { cn } from "@/lib/utils";

interface SiteHeaderProps {
  activePath?: "/" | "/new" | "/review" | "/summary";
}

export function SiteHeader({ activePath = "/" }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/90 bg-background/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-md font-semibold tracking-tight text-foreground"
        >
          <BrandMark />
          <span className="text-[17px]">BriefReady</span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 text-sm"
        >
          <Link
            href="/#journey"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Preview
          </Link>
          <Link
            href="/#how-it-works"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            How it works
          </Link>
          <Link
            href="/review"
            className={cn(
              "transition-colors hover:text-foreground",
              activePath === "/review"
                ? "font-medium text-accent"
                : "text-muted-foreground"
            )}
          >
            Builder review
          </Link>
          <Link
            href="/summary"
            className={cn(
              "transition-colors hover:text-foreground",
              activePath === "/summary"
                ? "font-medium text-accent"
                : "text-muted-foreground"
            )}
          >
            Summary &amp; versions
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          {activePath === "/" ? (
            <>
              <Link
                href="/new?demo=bakery"
                className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
              >
                Try bakery demo
              </Link>
              <Link
                href="/new"
                className={cn(buttonVariants({ variant: "default", size: "sm" }))}
              >
                Start a brief
              </Link>
            </>
          ) : activePath === "/new" ? (
            <Link
              href="/review"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Open review demo
            </Link>
          ) : (
            <Link
              href="/new"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              New brief
            </Link>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-foreground md:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav"
          className="border-t border-border bg-surface px-4 py-4 md:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-3 text-sm">
            <Link
              href="/#journey"
              className="rounded-md px-2 py-1.5 text-foreground hover:bg-surface-muted"
              onClick={() => setMobileOpen(false)}
            >
              Preview
            </Link>
            <Link
              href="/#how-it-works"
              className="rounded-md px-2 py-1.5 text-foreground hover:bg-surface-muted"
              onClick={() => setMobileOpen(false)}
            >
              How it works
            </Link>
            <Link
              href="/#evidence"
              className="rounded-md px-2 py-1.5 text-foreground hover:bg-surface-muted"
              onClick={() => setMobileOpen(false)}
            >
              Evidence labels
            </Link>
            <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
              <Link
                href="/new"
                className={cn(buttonVariants({ variant: "default" }), "w-full")}
                onClick={() => setMobileOpen(false)}
              >
                Start a brief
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
