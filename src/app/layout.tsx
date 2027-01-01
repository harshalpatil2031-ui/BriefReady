import type { Metadata } from "next";
import { AmbientBackdrop } from "@/components/ambient-backdrop";
import { CursorGlow } from "@/components/cursor-glow";
import "./globals.css";

export const metadata: Metadata = {
  title: "BriefReady — Every requirement has a receipt",
  description:
    "Turn scattered client messages into an evidence-backed project scope both sides can understand and approve.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="relative min-h-screen bg-[#05060b] text-foreground">
        <AmbientBackdrop />
        <CursorGlow />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to main content
        </a>
        <div className="relative z-10 flex min-h-screen flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
