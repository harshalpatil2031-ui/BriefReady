import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RequestEntryForm } from "@/components/request-entry-form";
import { Badge } from "@/components/ui/badge";

interface NewBriefPageProps {
  searchParams: Promise<{ demo?: string }>;
}

export default async function NewBriefPage({
  searchParams,
}: NewBriefPageProps) {
  const params = await searchParams;
  const initialDemo = params.demo === "bakery";

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader activePath="/new" />

      <main
        id="main-content"
        className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8"
      >
        <div className="mb-8 space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to overview
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
              Start a brief
            </h1>
            {initialDemo && (
              <Badge variant="warning">Bakery sample loaded</Badge>
            )}
          </div>

          <p className="max-w-2xl text-sm sm:text-base text-muted-foreground leading-relaxed">
            Paste a client chat or paragraph to clean the text, flag vague
            wording, and preview the evidence-backed breakdown.
          </p>
        </div>

        <RequestEntryForm initialDemo={initialDemo} />
      </main>

      <SiteFooter />
    </div>
  );
}
