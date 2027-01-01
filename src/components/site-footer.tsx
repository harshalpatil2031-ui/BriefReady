import Link from "next/link";
import { BrandMark } from "./brand-mark";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-white/[0.08] bg-[#06070d]/70 backdrop-blur-xl">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2 max-w-md">
            <div className="flex items-center gap-2 font-semibold text-foreground">
              <BrandMark className="h-6 w-6" />
              <span>BriefReady</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Every requirement has a receipt. Built by{" "}
              <span className="font-medium text-foreground">NovaNexus</span> for
              MeetAndHack Hackathon (BuildX).
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <Link
              href="/new"
              className="transition-colors hover:text-foreground"
            >
              Start a brief
            </Link>
            <Link
              href="/new?demo=bakery"
              className="transition-colors hover:text-foreground"
            >
              Bakery demo
            </Link>
            <Link
              href="/review"
              className="transition-colors hover:text-foreground"
            >
              Builder review
            </Link>
            <Link
              href="/summary"
              className="transition-colors hover:text-foreground"
            >
              Summary &amp; diff
            </Link>
          </div>
        </div>

        <div className="mt-8 border-t border-white/[0.07] pt-6 text-xs text-muted-foreground leading-relaxed">
          All sample chats shown on this site are fictional. A typed name records
          shared scope approval and is not a legal e-signature.
        </div>
      </div>
    </footer>
  );
}
