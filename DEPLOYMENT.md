# BriefReady Deployment & Setup Guide

Everything needed to run BriefReady locally, configure Supabase, and deploy previews on Vercel from a fresh checkout (**Issue #9**).

## 1. Local Setup

```bash
# 1. Install dependencies
pnpm install

# 2. Copy the environment template (never commit `.env.local`)
cp .env.example .env.local

# 3. Start the dev server
pnpm dev
```

Open `http://localhost:3000`.

### Common Commands

| Command | Purpose |
| :--- | :--- |
| `pnpm dev` | Start Next.js development server |
| `pnpm test` | Run deterministic offline Vitest suite (unit + API integration tests) |
| `pnpm exec tsc --noEmit` | Run strict TypeScript checking |
| `pnpm build` | Build production Next.js bundle |
| `pnpm lint` | Run ESLint |

## 2. Environment Variables

All environment variables are listed in [`.env.example`](./.env.example).

| Variable | Required? | Scope | Purpose |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes (for persisted routes) | Public / Server | Supabase project URL used by `src/lib/store.ts` |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes (for persisted routes) | **Server-only** | Service role key enforcing per-brief capability tokens; never expose to the browser |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Optional | **Server-only** | Enables live Gemini analysis (`mode: "live"`) via `@ai-sdk/google` |
| `GEMINI_MODEL` | Optional | **Server-only** | Model ID override (defaults to `gemini-3.5-flash-lite`) |

### Deterministic Demo Fallback

When `GOOGLE_GENERATIVE_AI_API_KEY` is unset — or when a live provider call fails or returns invalid output — `analyzeRequest()` in `src/lib/analysis.ts` falls back cleanly to deterministic demo mode and labels the response `mode: "demo"`. This keeps the request, review, client approval, and export flows testable without exposing credentials or crashing.

## 3. Supabase Setup & Migration

1. Create a new Supabase project.
2. Open the **SQL Editor** in the Supabase dashboard.
3. Run the migration file: [`supabase/migrations/202701010001_briefready.sql`](./supabase/migrations/202701010001_briefready.sql).
   - Creates `briefs`, `source_evidence`, `review_choices`, and `brief_versions`.
   - Enables Row Level Security (RLS) on all four tables so browser clients have no direct table access.
4. Copy the project URL (`NEXT_PUBLIC_SUPABASE_URL`) and service role key (`SUPABASE_SERVICE_ROLE_KEY`) from **Settings → API** into `.env.local` (and Vercel project settings).

## 4. Vercel Deployment & Preview Setup

1. Import the GitHub repository into Vercel (Framework Preset: **Next.js**).
2. Add the environment variables from `.env.example` under **Project Settings → Environment Variables** for both **Preview** and **Production**:
   - Required: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
   - Optional: `GOOGLE_GENERATIVE_AI_API_KEY`, `GEMINI_MODEL`
3. Keep `GOOGLE_GENERATIVE_AI_API_KEY` unset if you want a deterministic demo-mode preview; set it to enable live Three Builders Test analysis.
4. Deploy and record the live URL in [`README.md`](./README.md).
5. Verify on the preview URL that:
   - Creating a brief persists across refresh.
   - Builder and client links open independently without login.
   - Deleting a brief removes it and invalidates its shared link.

## 5. Privacy, Accessibility & Provider Limits

### Privacy & Security
- Provider and Supabase service-role credentials live strictly on the server; no secret keys are exposed in client bundles.
- RLS is enabled on all Supabase tables; browser access goes exclusively through Next.js API routes guarded by per-brief `builderToken` / `clientToken`.
- Users see an explicit AI processing notice before submitting text (`aiNoticeAccepted: true`).
- Collect only the project details needed for scope approval, and avoid pasting sensitive personal or payment credentials.
- Deleting a brief (`DELETE /api/briefs/[id]`) cascades to evidence, choices, and version snapshots.

### Accessibility
- Global `prefers-reduced-motion: reduce` support disables animations, reveals, and glitter-cursor motion in `src/app/globals.css` and `src/components/glitter-cursor.tsx`.
- Global `:focus-visible` outlines support keyboard navigation across links and buttons.
- High-contrast dark palette with icon + text status labels so evidence status does not rely on color alone.
- `overflow-x: hidden` on `body` prevents horizontal overflow on narrow mobile screens.

### Provider Limits
- Live Gemini analysis runs 3 concurrent `generateObject` calls (`maxOutputTokens: 1400` each).
- Rate limits, cold starts, or transient provider outages trigger automatic fallback to labeled `mode: "demo"`.
- A typed client approval records shared scope in BriefReady and is **not** a legal e-signature.
