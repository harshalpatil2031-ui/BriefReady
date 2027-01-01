import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BuilderReviewWorkspace } from "@/components/builder-review-workspace";

export default function ReviewPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader activePath="/review" />

      <main
        id="main-content"
        className="workspace-page mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8"
      >
        <BuilderReviewWorkspace />
      </main>

      <SiteFooter />
    </div>
  );
}
