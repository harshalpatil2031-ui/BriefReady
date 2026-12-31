# BriefReady · Round 2 GitHub issues

Three workstreams for the NovaNexus team. The published GitHub issues are linked below. Harshal coordinates the shared contract, database and route integration, pull requests and final merge. Owners are suggested from the Round 1 team roles. GitHub assignment requires repository access and each owner's username.

**Shared demo:** paste a messy bakery chat, compare three plans, inspect a client quote, review questions, approve on a phone, export the scope, then propose online payment in v2.

---

## 1. Build the builder and client experience

[GitHub issue 1](https://github.com/harshalpatil2031-ui/BriefReady/issues/1)

- **Owner** Pratyusha Padwal
- **Priority** P0
- **Suggested labels** `frontend`, `priority:p0`
- **Suggested branch** `feat/builder-client-experience`
- **Dependency** Agree on example data and API responses with Harshal and Nishad first.

### Goal

Make the review and approval flow easy to understand on a laptop or phone. Judges should be able to see why each decision matters and where the evidence came from.

### Deliverables

- Build a responsive Next.js and TypeScript workspace using Tailwind and accessible components. Include a paste field, bakery sample, privacy notice and analysis action.
- Show the three proposed plans and their differences. Display Confirmed, Unclear, Missing and Silent Assumption in words. Let the builder expand a confirmed point to see the exact client quote.
- Let the builder edit, remove, reorder and preselect up to seven questions. Show Fastest, Standard or Adds time/cost beside each choice. Surface assumptions and items excluded from v1.
- Build a phone-friendly client link with tap choices, Not sure / Decide later, and “That's not what I meant.” Capture a name and an explicit approval action. Describe it as a shared approval record.
- Render the read-only approved summary with Confirmed Scope, Not Included in v1, Open Decisions, Who Provides What and What Done Looks Like. Add Markdown download and Copy WhatsApp Summary actions.
- Show the previous approved version beside the proposed change, including additions, removals, the builder's time/cost note and approval status.
- Handle loading, empty, failed request and invalid-link states. Include keyboard focus, readable contrast and labels for controls.

### Acceptance criteria

- [ ] Paste the bakery chat, open review and share a client link using the integrated API.
- [ ] Expand a confirmed point and see the exact client wording. Flagging a misunderstanding leaves it for review.
- [ ] Complete the client flow at a narrow phone width and with a keyboard. Decide later appears under Open Decisions.
- [ ] Approval opens a read-only summary with all five sections. Download and copy actions work.
- [ ] A payment change displays the v1/v2 difference and manual effort note. v1 remains available.
- [ ] Submit a PR with desktop and mobile screenshots and a short walkthrough of the integrated flow.

### Review notes

Coordinate UI states with issue 2 and Harshal's routes. Use example data during development and replace it with the agreed API responses before the final demo.

---

## 2. Build the evidence-backed analysis and versioned backend

[GitHub issue 2](https://github.com/harshalpatil2031-ui/BriefReady/issues/2)

- **Owner** Nishad Kulkarni for analysis and core tests
- **Integration partner** Harshal Patil for persistence, routes and version locking
- **Priority** P0
- **Suggested labels** `backend`, `ai`, `priority:p0`
- **Suggested branch** `feat/three-builders-analysis`
- **Dependency** Agree on shared types with Pratyusha and Harshal before implementation.

### Goal

Make the Three Builders Test the core of the demo. The model proposes interpretations, code checks evidence and ranks gaps, and people review and approve the scope.

### Deliverables

- Define TypeScript and Zod schemas for source messages, evidence, plans, questions, choices, approvals and versions. Share example request/response payloads with the team.
- Clean timestamps and normalize speaker labels while preserving client wording. Only client messages or explicit client answers can support Confirmed. Mark unmatched or ambiguous quotes Unclear.
- Run three plausible interpretations concurrently through the Vercel AI SDK and a Gemini Flash-Lite model available to the team. Validate structured output. Provide a clearly labeled deterministic demo fallback for missing provider access.
- Compare plans and rank differences by likely rework. Keep up to seven questions. Use a fixed checklist for shared assumptions such as content, domain, ordering, payment and delivery. Label effort choices and derive Not Included from unselected options.
- With Harshal, connect the analysis to Next.js routes and Supabase persistence. Support builder review, sharing, client answers, approval, read-only viewing and deletion. Keep provider credentials on the server and collect minimal personal data.
- Save approved versions as immutable snapshots. Create changes as new drafts with a diff and builder-entered time/cost note. Keep v1 unchanged until the client approves v2. Generate Markdown and WhatsApp summaries from the saved version.
- Add Vitest coverage for speaker handling, quote matching, ranking limits, shared assumptions, undecided answers and version comparison.

### Acceptance criteria

- [ ] Exact client quotes can be traced to the source. Builder statements and invented quotes never become Confirmed.
- [ ] Three provider calls run concurrently when configured. Demo fallback is visibly identified when used.
- [ ] The bakery example surfaces a meaningful difference and at least one shared assumption. No more than seven questions reach the client.
- [ ] Review edits and client answers survive refresh with persistent storage. Only an explicit client approval locks the version.
- [ ] Adding online payment creates v2 with a visible diff and manual effort note. The approved v1 snapshot stays unchanged.
- [ ] Tests pass. The PR includes sample inputs, outputs and instructions for the UI integration.

### Review notes

Keep model suggestions separate from verified evidence. Document the actual model ID and any provider limits. Harshal reviews the persistence and route integration with Nishad before merge.

---

## 3. Deploy and validate the judge-ready demo

[GitHub issue 3](https://github.com/harshalpatil2031-ui/BriefReady/issues/3)

- **Owner** Harshita Panjwani
- **Priority** P0
- **Suggested labels** `qa`, `deployment`, `priority:p0`
- **Suggested branch** `chore/deployment-and-test-evidence`
- **Dependency** Prepare test cases and deployment instructions immediately. Verify the integrated app after issues 1 and 2 land.

### Goal

Deliver a reproducible deployment, documented test evidence and a rehearsed three-minute walkthrough. Record actual results so the team can explain both strengths and limits.

### Deliverables

- Write setup instructions, environment-variable names, database migration steps and Vercel deployment steps. Add an example environment file without real credentials. Coordinate Supabase and hosting access with Harshal.
- Deploy the integrated Next.js app to Vercel with persistent Supabase storage. Verify the live URL, shared client link and saved approval in a fresh browser session.
- Prepare ten sample requests covering messy chats, vague deadlines, missing content, conflicting interpretations and shared assumptions. Write expected gaps before running the app. Compare with a single-prompt baseline when provider access permits.
- Test the bakery flow on desktop and phone, including quote accuracy, decide-later answers, meaning checks, read-only approval, export, deletion and the payment change in v2.
- Collect feedback from student developers or freelancers with permission. Record completion time, effort-label feedback and meaning-check use. Separate measured results from targets.
- Prepare a three-minute script and a fallback recording or screenshots. Document known limits, privacy and accessibility observations, and any remaining defects.

### Acceptance criteria

- [ ] The live URL opens and a fresh session can complete the persisted approval flow.
- [ ] A teammate can follow the README from a fresh checkout using their own configuration.
- [ ] Ten cases have documented expected gaps and observed results, including false confirmations and baseline comparisons where available.
- [ ] A phone walkthrough and keyboard check are recorded. Unresolved defects have clear reproduction steps.
- [ ] The demo shows paste, three plans, exact evidence, client approval, export and the v2 change within three minutes.
- [ ] The PR includes the live URL, test report, demo script and known limitations.

### Review notes

Start with sample data and a checklist while the app is being built. Report unavailable measurements honestly. Keep personal details out of test fixtures and screenshots.
