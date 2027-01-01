# BriefReady

**Every requirement has a receipt.**

BriefReady helps freelancers, student developers and small teams turn scattered client messages into a scope both sides can understand and approve. Every confirmed point links back to the client's words. Later changes get their own version and a visible record of what changed.

Built by **NovaNexus** for MeetAndHack Hackathon (BuildX).

## Project status

Round 2 implementation is underway. The request interface and Person 2 analysis, persistence, approval, change-version, and export APIs are implemented. Live provider analysis and persistence require the environment variables in `.env.example` and the Supabase migration. The remaining UI, deployment and end-to-end release work is tracked in [ISSUES.md](ISSUES.md).

## The problem

“Build a modern website for my bakery quickly” leaves ordering, delivery, content ownership and deadlines open to interpretation. Builders fill those gaps with guesses, and clients discover the mismatch after work starts.

BriefReady gives the builder a short review process and the client a phone-friendly set of choices. Both receive a shared scope with evidence, open decisions and clear exclusions.

## How the flow works

1. **Paste and clean** — The builder pastes a request or chat. The app normalizes speaker labels and removes timestamps while retaining client wording.
2. **Compare three plans** — The Three Builders Test explores three plausible interpretations in parallel. Code checks quotes and ranks differences by likely rework. A fixed checklist catches assumptions the plans share.
3. **Review** — The builder edits or removes questions, reviews evidence and shares a client link with up to seven questions.
4. **Answer and approve** — The client chooses options, can flag a misunderstanding or leave a decision open, and types their name to approve the shared record.
5. **Export and change** — The approved version becomes read-only. The builder downloads Markdown or copies a WhatsApp summary. A new request creates a draft version with a diff and a manual time/cost note.

## What the client receives

| Section | Contents |
| --- | --- |
| Confirmed Scope | Agreed work with links to the supporting client words or answers |
| Not Included in v1 | Options explicitly left out of this version |
| Open Decisions | Questions the client chose to decide later |
| Who Provides What | Owners for photos, text, logo, domain and account details |
| What Done Looks Like | Plain-language checks for completion |

## Evidence labels

| Label | Meaning |
| --- | --- |
| Confirmed | Supported by an explicit client statement or answer |
| Unclear | The wording has more than one plausible interpretation |
| Missing | A relevant decision has no answer yet |
| Silent Assumption | A shared assumption that still needs confirmation |

## Implemented backend stack

| Layer | Choice |
| --- | --- |
| App | Next.js, TypeScript, Tailwind CSS and shadcn/ui |
| Analysis | Vercel AI SDK, Zod and Gemini 3.5 Flash-Lite (`gemini-3.5-flash-lite`), with labeled deterministic fallback |
| Persistence | Supabase PostgreSQL with saved version snapshots |
| Core logic | TypeScript for cleaning, quote checks, ranking, exclusions and diffs |
| Tests and hosting | Vitest and Vercel |

Person 2's API routes, payloads and token usage are documented in [docs/api-examples.md](docs/api-examples.md). Configure the variables in `.env.example`, then apply `supabase/migrations/202701010001_briefready.sql` in Supabase before using persisted routes. Analysis latency is returned as `latencyMs` so the 3–5 second target can be measured in a configured deployment; no provider latency has been recorded in this checkout.

The model suggests interpretations. Code validates evidence and manages versions. The builder reviews suggestions and the client approves the record. Provider credentials stay on the server. If a demo fallback is implemented, label it clearly in the UI and demo notes.

## Team workstreams

Each person owns four issues. The numbers below link to the GitHub issues. Full tasks, dependencies, suggested branches and completion checks are in [ISSUES.md](ISSUES.md).

| Owner | Steps |
| --- | --- |
| Person 1 · Interface | [1. Landing page and request entry](../../issues/1) · [4. Builder review](../../issues/4) · [7. Client approval](../../issues/7) · [10. Summary and versions](../../issues/10) |
| Person 2 · Core and server | [2. Evidence checks](../../issues/2) · [5. Three Builders Test](../../issues/5) · [8. Persistence](../../issues/8) · [11. Changes and exports](../../issues/11) |
| Person 3 · Quality and delivery | [3. Test fixtures](../../issues/3) · [6. Automated checks](../../issues/6) · [9. Deployment setup](../../issues/9) · [12. Release validation](../../issues/12) |

## Integration order

1. Start issues 1, 2 and 3 together. Person 2 shares example API payloads for the team to review.
2. Build issues 4 and 5 in parallel. Person 3 prepares automated checks in issue 6.
3. Integrate client approval and persistence in issues 7 and 8. Start deployment preparation in issue 9.
4. Connect the summary and version changes in issues 10 and 11. Finish the live walkthrough and demo in issue 12.

Work can begin with example data before dependent routes land. Follow each issue's dependency notes for final integration. Assign GitHub owners once team access and usernames are available.

## Frontend quality goal

The landing page should explain BriefReady immediately, offer a working demo and lead directly into the workspace. Use one visual system across landing, review, client approval and summary screens. Check mobile layouts, keyboard use, contrast and reduced-motion preferences before release.

## Round 2 definition of done

- [ ] A pasted chat produces three plausible plans, checked quotes and up to seven ranked questions.
- [ ] The builder can review questions and share a mobile-friendly client link.
- [ ] Client answers, undecided choices and approval persist. Approved versions remain read-only.
- [ ] The summary contains all five sections and supports Markdown download and WhatsApp copy.
- [ ] An online-payment request creates a v2 draft with a visible diff and builder-entered effort note.
- [ ] The deployed URL and a fresh-session walkthrough work with persistent storage.
- [ ] Tests and observed results from ten sample requests are documented.
- [ ] Vague words are highlighted, client links work without login, and numbered questions can be copied into chat.
- [ ] Separate builder and client links, provider disclosure and brief deletion work.

## Three-minute demo

| Time | Show |
| --- | --- |
| 0:00–0:30 | Paste the messy bakery chat and run analysis |
| 0:30–1:10 | Compare plans, inspect an exact client quote and review a shared assumption |
| 1:10–1:55 | Open the client link, answer questions and approve |
| 1:55–2:20 | Show the read-only summary and export |
| 2:20–3:00 | Add online payment, show the v1/v2 diff and approve the change |

## Scope and limits

Round 2 excludes billing, project boards, autonomous agents, client chatbots, automatic price estimates, direct WhatsApp/email integrations and legal e-signatures. A typed name records approval and has no legal-signature claim. Private links may be forwarded, so keep personal information to a minimum and support deletion. Warn users before sending text to an AI provider.

After the hackathon, consider Hindi, Marathi and Tamil responses, project-specific checklists, screenshot or voice-note inputs and milestone checklists.

## Testing and deployment

- **Live Vercel URL:** `TBD — add deployed preview URL here after Vercel setup`
- **Setup & Deployment Guide:** [DEPLOYMENT.md](DEPLOYMENT.md) (local setup, `.env.example` variables, Supabase migration, Vercel preview steps, privacy, accessibility, and provider limits)
- **Automated Tests:** Run `pnpm test` (offline Vitest unit + API integration suite) and `pnpm exec tsc --noEmit`. See [TESTING.md](TESTING.md) for coverage and failure-reporting template.
- **Evaluation Report & Demo Prep:** See [evaluation/results-template.md](evaluation/results-template.md) (10-fixture observed results), [evaluation/ui-accessibility-audit.md](evaluation/ui-accessibility-audit.md), and [evaluation/demo-script.md](evaluation/demo-script.md).

Keep credentials out of the repository. Report measured results separately from targets. The initial targets are zero false confirmations across ten requests, 3–5 second live analysis latency, and a client flow under two minutes.

Also record analysis latency against the 3–5 second target, gaps found versus a single-prompt baseline, effort-label choices and mistakes caught by the meaning check. Aim for feedback from 5–8 potential users and report the actual sample size.
