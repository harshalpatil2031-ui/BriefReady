# BriefReady · Round 2 build issues

Project: NovaNexus / MeetAndHack BuildX. Goal: a deployed, three-minute demo in which a messy bakery chat becomes a client-approved, evidence-backed scope and a versioned change request.

The workstreams below have suggested owners from the Round 1 team. GitHub assignment requires each person's GitHub username. Harshal coordinates integration and reviews pull requests.

---

## 1. Build the polished builder and client experience

**Owner:** Pratyusha Padwal  
**Labels:** `frontend`, `priority:p0`  
**Depends on:** shared data contract from issue 2.

### Outcome

Deliver a responsive Next.js + TypeScript interface that makes the entire scope review feel effortless. Use Tailwind and accessible components. The bakery demo should be understandable without explaining the screen.

### Work

- Build a builder workspace with a paste field, sample bakery chat, privacy notice, loading/error states and a clear start action.
- Show the three proposed plans, their differences, and the four statuses in words: Confirmed, Unclear, Missing and Silent Assumption. Let the builder inspect the exact client quote for each confirmed point.
- Provide a review screen to edit, remove, reorder and preselect up to seven questions. Each option displays Fastest, Standard or Adds time/cost. Show assumptions and items excluded from v1.
- Build a mobile-first client link page with tap choices, Not sure / Decide later, a meaning-check action labeled “That's not what I meant,” name entry and approval confirmation. Never imply a legal signature.
- Show the read-only approved summary with all five sections: Confirmed Scope, Not Included in v1, Open Decisions, Who Provides What and What Done Looks Like. Add Markdown download and Copy WhatsApp Summary actions.
- Show v1 and a proposed v2 side by side, with additions/removals, the builder's time/cost note and approval status.

### Acceptance criteria

- [ ] A builder can paste the bakery chat and reach review, then share a client link.
- [ ] A client can complete the flow on a narrow phone screen using keyboard or touch; undecided answers remain open.
- [ ] Confirmed points reveal exact client words. Statuses have text labels and visible focus states.
- [ ] Approved v1 is read-only, exports work, and the payment change is clearly visible in v2.
- [ ] Screens handle loading, empty and error states and pass the end-to-end bakery walkthrough with issue 2.

### Demo evidence

Attach desktop and mobile screenshots to the PR. Record the paste → review → client approval → summary journey and note any remaining UI limitations.

---

## 2. Build the evidence-backed analysis and versioned backend

**Owner:** Nishad Kulkarni  
**Labels:** `backend`, `ai`, `priority:p0`  
**Depends on:** coordinate the data contract with issue 1; database configuration for issue 3.

### Outcome

Implement the core that separates client evidence from suggestions, ranks consequential gaps and persists approved snapshots. The Three Builders Test is the centerpiece of the demo.

### Work

- Define typed schemas for briefs, evidence, plans, questions, choices, approvals and versions using TypeScript and Zod. Publish the API contract to issue 1 early.
- Clean pasted chats by removing timestamps and normalizing speaker labels. Preserve client text for exact quote checks. Builder messages cannot establish confirmed scope. Mark unmatched or ambiguous suggestions Unclear.
- Run three distinct, plausible plan suggestions concurrently through the AI SDK and Gemini when configured. Validate structured output and support a clearly labeled deterministic demo mode when no provider key is set.
- Compare plans, rank differences by likely rework and keep at most seven questions. Include a fixed checklist for shared assumptions such as content, domain, delivery and payment. Supply effort labels and build Not Included from unselected options.
- Add server routes and Supabase persistence for creating, reviewing, sharing, approving, reading and deleting briefs. Use separate unguessable builder and client links. Keep provider credentials on the server and avoid storing unnecessary personal data.
- Lock approved snapshots. Creating a change produces a new draft with a diff and a builder-entered time/cost note. Preserve v1 until v2 is approved. Generate Markdown and WhatsApp summaries from the saved version.
- Add Vitest coverage for quote checks, speaker handling, ranking limits, undecided answers, immutable approvals and version comparison.

### Acceptance criteria

- [ ] A real client quote can be traced to the original message; invented quotes never become confirmed.
- [ ] Three plans run concurrently in provider mode; the demo fallback is visibly labeled.
- [ ] Review changes and client choices persist across refreshes. Only client approval locks a version.
- [ ] v1 stays unchanged when online payments are added to v2; the diff and manual effort note survive reload.
- [ ] Tests pass and the UI can use the documented API without manual data edits.

### Demo evidence

Include sample input/output, test results and a short explanation of what the model suggests versus what code and people verify.

---

## 3. Ship the deployment and prove the demo with real tests

**Owner:** Harshita Panjwani  
**Labels:** `qa`, `deployment`, `priority:p0`  
**Depends on:** working routes and UI from issues 1 and 2.

### Outcome

Make BriefReady reproducible and judge-ready. Deliver a live URL, a tested bakery scenario and honest evidence of what worked and what still needs improvement.

### Work

- Set up the project README, local setup instructions, environment-variable examples without real credentials, database migration instructions and Vercel deployment steps. Coordinate hosting and Supabase access with Harshal.
- Deploy the integrated Next.js app to Vercel with persistent Supabase storage. Verify the public URL, client link and saved approval after a fresh browser session.
- Prepare ten varied requests, including messy chats, vague deadlines, conflicting builder suggestions and missing content. Record expected gaps manually and compare outputs with a single-prompt baseline where provider access allows.
- Run the full bakery flow on desktop and phone. Check quote accuracy, no false confirmations, answer-later behavior, read-only approvals, export, deletion and the payment v2 change.
- Collect feedback from student developers or freelancers with permission. Record observed completion time, meaning-check use and effort-label feedback. Report actual results and limitations.
- Prepare a three-minute demo script with a fallback recording or screenshots. Document privacy, accessibility, provider limitations and deployment details.

### Acceptance criteria

- [ ] A live URL opens and the complete flow works with persisted data.
- [ ] README lets a teammate run the app from a fresh checkout without sharing credentials.
- [ ] Ten test cases and observed results are documented, including false confirmations and gaps found.
- [ ] At least one mobile walkthrough and keyboard check are recorded; unresolved defects have issues.
- [ ] The three-minute demo covers the bakery chat, evidence, approval, export and v2 change.

### Demo evidence

Add the deployment URL, test report, demo script and known limitations to the PR. Clearly distinguish measured results from targets.
