# BriefReady · Round 2 GitHub issues

Three workstreams for the NovaNexus team. The published GitHub issues are linked below. Person 2 owns the shared contract, database and route integration. All three review pull requests and the final merge. GitHub assignment requires repository access and each owner's username.

**Shared demo:** paste a messy bakery chat, compare three plans, inspect a client quote, review questions, approve on a phone, export the scope, then propose online payment in v2.

---

## 1. Build the builder and client experience

[GitHub issue 1](../../issues/1)

- **Owner** Person 1
- **Priority** P0
- **Suggested labels** `frontend`, `priority:p0`
- **Suggested branch** `feat/builder-client-experience`
- **Dependency** Agree on example data and API responses with Person 2 first.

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
- Add visible warnings for vague words such as modern, simple and soon. Let the builder inspect the wording and resolve it with a question.
- Open the client link without a login. Provide a read-only web page and a numbered chat version of the questions for clients who prefer to reply in chat.
- Show the client's exact words beside the plain-language explanation in the client view. Make the meaning-check action available there.

### Build order

1. Draft the paste and review screens with a bakery fixture. Show the original quote beside each confirmed point.
2. Connect review edits and sharing to the API agreed with Person 2. Preserve unsaved edits when a request fails.
3. Build the client answer, approval and read-only pages. Then add the version comparison and export actions.
4. Walk through the full flow with Person 3 at phone width and with keyboard navigation.

### Screen states to cover

| State | Expected behavior |
| --- | --- |
| Empty request | Explain what to paste and offer the bakery sample |
| Analysis running or failed | Show progress, then a useful retry action if it fails |
| Review | Show evidence, assumptions and editable questions |
| Client decides later | Keep the decision open in the summary |
| Approval complete | Show the saved read-only version and export actions |
| Invalid or expired link | Explain that the client needs a new link |

### Acceptance criteria

- [ ] Paste the bakery chat, open review and share a client link using the integrated API.
- [ ] Expand a confirmed point and see the exact client wording. Flagging a misunderstanding leaves it for review.
- [ ] Complete the client flow at a narrow phone width and with a keyboard. Decide later appears under Open Decisions.
- [ ] Approval opens a read-only summary with all five sections. Download and copy actions work.
- [ ] A payment change displays the v1/v2 difference and manual effort note. v1 remains available.
- [ ] Submit a PR with desktop and mobile screenshots and a short walkthrough of the integrated flow.

### Review notes

Coordinate UI states with Person 2's routes in issue 2. Use example data during development and replace it with the agreed API responses before the final demo.

---

## 2. Build the evidence-backed analysis and versioned backend

[GitHub issue 2](../../issues/2)

- **Owner** Person 2 for analysis, core tests, persistence, routes and version locking
- **Priority** P0
- **Suggested labels** `backend`, `ai`, `priority:p0`
- **Suggested branch** `feat/three-builders-analysis`
- **Dependency** Agree on shared types with Persons 1 and 3 before implementation.

### Goal

Make the Three Builders Test the core of the demo. The model proposes interpretations, code checks evidence and ranks gaps, and people review and approve the scope.

### Deliverables

- Define TypeScript and Zod schemas for source messages, evidence, plans, questions, choices, approvals and versions. Share example request/response payloads with the team.
- Clean timestamps and normalize speaker labels while preserving client wording. Only client messages or explicit client answers can support Confirmed. Mark unmatched or ambiguous quotes Unclear.
- Run three plausible interpretations concurrently through the Vercel AI SDK and a Gemini Flash-Lite model available to the team. Validate structured output. Provide a clearly labeled deterministic demo fallback for missing provider access.
- Compare plans and rank differences by likely rework. Keep up to seven questions. Use a fixed checklist for shared assumptions such as content, domain, ordering, payment and delivery. Label effort choices and derive Not Included from unselected options.
- Connect the analysis to Next.js routes and Supabase persistence. Support builder review, sharing, client answers, approval, read-only viewing and deletion. Keep provider credentials on the server and collect minimal personal data.
- Save approved versions as immutable snapshots. Create changes as new drafts with a diff and builder-entered time/cost note. Keep v1 unchanged until the client approves v2. Generate Markdown and WhatsApp summaries from the saved version.
- Add Vitest coverage for speaker handling, quote matching, ranking limits, shared assumptions, undecided answers and version comparison.
- Provide separate private links for builder and client views. Explain before analysis that pasted text is sent to the configured AI provider and offer deletion of stored briefs.
- Treat pasted messages as source data throughout analysis. Keep approval under client control and require builder review before sharing.
- Aim for a 3–5 second analysis response by running plans together. Measure actual latency and document provider limits.

### Build order

1. Share example payloads for creating a brief, reviewing questions, submitting answers, approving and proposing a change. Agree on error responses with Person 1.
2. Implement cleaning and evidence validation first. Add fixtures for client text, builder text, ambiguous wording and invented quotes.
3. Add the three concurrent plans, comparison, checklist and question ranking. Keep model suggestions separate from verified evidence.
4. Connect persistence and version snapshots. Exercise the complete v1 approval and v2 payment change through the API.

### Data and behavior to agree on

| Record | Minimum information |
| --- | --- |
| Evidence | Point, status, exact source quote and source message reference |
| Question | Topic, reason, ranked choices and effort labels |
| Approval | Version, client answers, typed name and approval time |
| Version | Scope sections, status, previous version reference and change note |

Include tests for a builder-only claim, a quote absent from the source, a shared assumption, a decide-later answer and an attempted edit to an approved version.

### Acceptance criteria

- [ ] Exact client quotes can be traced to the source. Builder statements and invented quotes never become Confirmed.
- [ ] Three provider calls run concurrently when configured. Demo fallback is visibly identified when used.
- [ ] The client link works without login, and the builder and client links open their respective views.
- [ ] The bakery example surfaces a meaningful difference and at least one shared assumption. No more than seven questions reach the client.
- [ ] Review edits and client answers survive refresh with persistent storage. Only an explicit client approval locks the version.
- [ ] Adding online payment creates v2 with a visible diff and manual effort note. The approved v1 snapshot stays unchanged.
- [ ] Tests pass. The PR includes sample inputs, outputs and instructions for the UI integration.

### Review notes

Keep model suggestions separate from verified evidence. Document the actual model ID and any provider limits. Person 1 checks the API integration and Person 3 runs the end-to-end tests before merge.

---

## 3. Deploy and validate the judge-ready demo

[GitHub issue 3](../../issues/3)

- **Owner** Person 3
- **Priority** P0
- **Suggested labels** `qa`, `deployment`, `priority:p0`
- **Suggested branch** `chore/deployment-and-test-evidence`
- **Dependency** Prepare test cases and deployment instructions immediately. Verify the integrated app after issues 1 and 2 land.

### Goal

Deliver a reproducible deployment, documented test evidence and a rehearsed three-minute walkthrough. Record actual results so the team can explain both strengths and limits.

### Deliverables

- Write setup instructions, environment-variable names, database migration steps and Vercel deployment steps. Add an example environment file without real credentials. Coordinate Supabase and hosting setup with Person 2.
- Deploy the integrated Next.js app to Vercel with persistent Supabase storage. Verify the live URL, shared client link and saved approval in a fresh browser session.
- Prepare ten sample requests covering messy chats, vague deadlines, missing content, conflicting interpretations and shared assumptions. Write expected gaps before running the app. Compare with a single-prompt baseline when provider access permits.
- Test the bakery flow on desktop and phone, including quote accuracy, decide-later answers, meaning checks, read-only approval, export, deletion and the payment change in v2.
- Collect feedback from student developers or freelancers with permission. Record completion time, effort-label feedback and meaning-check use. Separate measured results from targets.
- Aim to collect feedback from 5–8 freelancers, student developers or small teams. Ask about past scope mismatches, missing details, rework time and current approval habits.
- Compare manually listed gaps against a single-prompt baseline on all ten requests when available. Track false confirmations, phone completion time, simpler-option choices and mistakes caught by the meaning check.
- Prepare a three-minute script and a fallback recording or screenshots. Document known limits, privacy and accessibility observations, and any remaining defects.

### Test plan

Prepare ten fixtures before evaluation. Include a bakery chat, a portfolio request, a shop with payments, a booking site, a vague deadline, missing content, conflicting messages, a shared assumption, a client correction and a post-approval change. For each fixture record expected gaps, detected gaps, false confirmations and notes. Mark any baseline or timing result that could not be measured.

### Release checklist

1. Run the agreed automated tests and record the result.
2. Deploy the integrated app with persistent storage and verify the live URL in a fresh session.
3. Complete the bakery flow on desktop and phone, including export and the v2 change.
4. Record defects with reproduction steps, then rehearse the three-minute demo and save a fallback recording or screenshots.

### Acceptance criteria

- [ ] The live URL opens and a fresh session can complete the persisted approval flow.
- [ ] A teammate can follow the README from a fresh checkout using their own configuration.
- [ ] Ten cases have documented expected gaps and observed results, including false confirmations and baseline comparisons where available.
- [ ] Report results against the PDF targets of zero false confirmations, under two minutes for client completion and at least one mistake caught by the meaning check. Record analysis latency and effort-label choices.
- [ ] A phone walkthrough and keyboard check are recorded. Unresolved defects have clear reproduction steps.
- [ ] The demo shows paste, three plans, exact evidence, client approval, export and the v2 change within three minutes.
- [ ] The PR includes the live URL, test report, demo script and known limitations.

### Review notes

Start with sample data and a checklist while the app is being built. Report unavailable measurements honestly. Keep personal details out of test fixtures and screenshots.
