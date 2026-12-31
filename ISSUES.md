# BriefReady · Round 2 implementation issues

Twelve steps, four per person. Issue numbers match GitHub. Each step has an owner, dependencies, deliverables and completion checks. Review each other's pull requests.

**Demo path** — Paste a bakery chat, compare three plans, inspect evidence, answer on a phone, approve v1, export the scope and propose online payment in v2.

---

## 1. [Person 1] Build the landing page, app shell and request entry

- **Owner** Person 1
- **Depends on** Nothing
- **Branch** feat/request-entry

### Deliverables
- Design a memorable BriefReady landing page with a clear headline, short value proposition, and primary Start a brief action. Add a secondary Try bakery demo action that opens a working sample flow.
- Show the product journey in a visual preview: messy request, checked evidence, client choices and approved scope. Include a concise How it works section and the main benefits. Use fictional sample content and avoid invented metrics or testimonials.
- Establish a consistent visual system for the landing page and workspace. Define typography, colors, spacing, buttons, cards, status labels and icons. Create a distinct brand mark and use subtle motion where it helps comprehension.
- Initialize the Next.js and TypeScript interface with Tailwind CSS and shadcn/ui. Establish navigation, typography and responsive spacing.
- Add a request form for a paragraph or full chat, a fictional bakery sample and a notice before text is sent to an AI provider.
- Create loading, empty and failure states. Preserve pasted text on failure.
- Connect the form to the API contract agreed with Person 2 in issue 2.

### Landing page build order
1. Sketch the desktop and mobile layouts. Put the headline, product preview and primary action near the top.
2. Build the navigation, hero, product preview and How it works section. Route both calls to action to real screens.
3. Apply the visual system to the request form and shared components. Check reduced-motion preferences and keyboard navigation.

### Done when
- [ ] The landing page explains the product at a glance and both calls to action work.
- [ ] Desktop and mobile layouts have no clipped content or horizontal overflow. Navigation and controls work with a keyboard.
- [ ] Visual preview, colors and typography carry through to the workspace. Motion respects reduced-motion preferences.
- [ ] A user can paste or load the sample and start analysis.
- [ ] Empty input cannot be submitted. Failed requests offer retry without losing text.
- [ ] Phone and desktop layouts work with labeled controls and keyboard focus.
- [ ] PR includes screenshots and a walkthrough.

---

## 2. [Person 2] Implement chat cleaning and evidence checks

- **Owner** Person 2
- **Depends on** Nothing
- **Branch** feat/evidence-checks

### Deliverables
- Define TypeScript and Zod schemas for messages, evidence, questions, approvals and versions. Share example API payloads with the team.
- Normalize timestamps and speaker labels while preserving client wording. Handle plain paragraphs and multi-speaker chats.
- Validate proposed quotes against client messages. Mark unsupported or ambiguous points Unclear. Use Confirmed only for explicit client statements or answers.
- Represent Confirmed, Unclear, Missing and Silent Assumption. Flag vague words such as modern, simple and soon.
- Add Vitest cases for client quotes, builder-only claims, missing quotes, ambiguity and cleaning.

### Done when
- [ ] Person 1 can use the shared payload examples.
- [ ] Each confirmed point references an actual client quote or answer.
- [ ] Invented quotes and builder-only claims never become confirmed.
- [ ] Tests pass with a messy bakery chat fixture.

---

## 3. [Person 3] Prepare test fixtures and evaluation

- **Owner** Person 3
- **Depends on** Nothing
- **Branch** test/request-fixtures

### Deliverables
- Write ten fictional requests covering a bakery, portfolio, store, booking app, vague deadline, missing content, conflicting messages, shared assumption, client correction and later change.
- Record expected gaps and explicit client statements before running the app.
- Create a results template for detected gaps, false confirmations, analysis time, single-prompt baseline and notes.
- Prepare a feedback script about misunderstandings, rework time and approval habits. Aim for 5–8 potential users with permission.

### Done when
- [ ] Ten fixtures and expected answers are available to the team.
- [ ] The evaluation template distinguishes targets from observed results.
- [ ] Persons 1 and 2 review the demo wording and evidence expectations.

---

## 4. [Person 1] Build the builder review screen

- **Owner** Person 1
- **Depends on** Issues 1 and 2
- **Branch** feat/builder-review

### Deliverables
- Carry the landing page's visual system into the review workspace. Use clear hierarchy, responsive panels and consistent status components.
- Display three proposed plans, their differences and all four evidence labels.
- Make exact client quotes expandable beside confirmed points. Show vague-word warnings and shared assumptions.
- Let the builder edit, remove, reorder and preselect up to seven questions. Show Fastest, Standard and Adds time/cost choices.
- Add a review action before sharing. Use example data until issue 5 provides analysis results.

### Done when
- [ ] A builder can review the bakery plans and inspect an exact quote.
- [ ] Question edits and selections appear in outgoing review data.
- [ ] Assumptions and unselected options are clear.
- [ ] Keyboard and narrow-screen walkthroughs pass.
- [ ] Review actions and status labels are easy to scan without relying on color alone.

---

## 5. [Person 2] Build the Three Builders Test and question ranking

- **Owner** Person 2
- **Depends on** Issue 2
- **Branch** feat/three-builders-test

### Deliverables
- Use the Vercel AI SDK, Zod and an available Gemini Flash-Lite model to request three plausible interpretations concurrently.
- Validate structured responses and pass suggested quotes through evidence checks. Provide a labeled deterministic demo mode when provider access is unavailable.
- Compare plans, rank differences by likely rework and return up to seven questions. Include a fixed checklist for shared assumptions about content, domain, delivery and payment.
- Label choices by effort and derive Not Included from unselected options. Test ranking and shared assumptions.

### Done when
- [ ] The bakery example shows three plausible plans and meaningful differences.
- [ ] A shared assumption appears even when all plans agree.
- [ ] Provider calls run together. Record actual latency against the 3–5 second target.
- [ ] Invalid output cannot create confirmed evidence. Demo mode is labeled.

---

## 6. [Person 3] Automate core and integration checks

- **Owner** Person 3
- **Depends on** Issues 2, 3 and 5
- **Branch** test/core-integration

### Deliverables
- Set up the Vitest workflow using issue 3 fixtures. Run tests without a live AI provider using controlled responses.
- Cover source matching, speaker handling, question limits, shared assumptions and decide-later behavior.
- Add integration checks as routes land for review, approval, saved versions and exports.
- Document the test command and report failures with reproduction steps.

### Done when
- [ ] Automated tests run from a fresh checkout.
- [ ] Tests cover failure and undecided cases as well as the bakery flow.
- [ ] Results are shared with Persons 1 and 2 before release.

---

## 7. [Person 1] Build the client answer and approval flow

- **Owner** Person 1
- **Depends on** Issues 4 and 8 for live integration
- **Branch** feat/client-approval

### Deliverables
- Use large tap targets, readable text and a clear progress indicator for the mobile client flow. Keep the client page visually consistent with the rest of BriefReady.
- Build a phone-friendly client page that opens from a shared link without login.
- Show explanations beside exact client words. Add tap choices, Not sure / Decide later and "That's not what I meant."
- Capture a typed name and explicit approval. Explain that approval records the shared scope.
- Offer a numbered question summary for chat replies. Handle invalid links and failed submissions.

### Done when
- [ ] A client can answer and approve at phone width without login.
- [ ] Decide later remains open and a meaning correction is visible to the builder.
- [ ] Numbered chat copy contains the same questions as the page.
- [ ] Failed submission preserves entered answers.

---

## 8. [Person 2] Persist briefs and implement approval routes

- **Owner** Person 2
- **Depends on** Issues 2 and 5
- **Branch** feat/brief-persistence

### Deliverables
- Define Supabase tables and migrations for briefs, source evidence, review choices and versions.
- Implement Next.js routes to create a brief, save builder review, share, record client answers, approve and delete.
- Provide separate private builder and client links. Keep provider credentials on the server and collect only needed data.
- Save approved versions as read-only snapshots. Only explicit client approval locks a version. Publish route examples for Persons 1 and 3.

### Done when
- [ ] Review and answers persist after refresh and in a fresh session.
- [ ] A client can approve and v1 becomes read-only.
- [ ] Attempts to edit an approved snapshot are rejected.
- [ ] Deletion removes the stored brief and its shared link no longer opens it.

---

## 9. [Person 3] Prepare deployment and setup documentation

- **Owner** Person 3
- **Depends on** Can start after issue 1; final verification needs issue 8
- **Branch** chore/deployment-setup

### Deliverables
- Document local setup, environment-variable names, database migrations and Vercel deployment steps.
- Add an example environment file without credentials. Coordinate Supabase setup with Person 2.
- Prepare a Vercel preview and record configuration steps. Label demo fallback when no provider key is available.
- Document privacy, accessibility and provider limits.

### Done when
- [ ] A teammate can follow the README from a fresh checkout.
- [ ] A preview URL opens and reaches the configured database after integration.
- [ ] No real credentials appear in the repository or screenshots.

---

## 10. [Person 1] Build the summary and version comparison UI

- **Owner** Person 1
- **Depends on** Issues 7, 8 and 11 for live integration
- **Branch** feat/summary-version-view

### Deliverables
- Design a polished read-only summary with clear section hierarchy. On phones, stack the version comparison with explicit version and change labels.
- Show Confirmed Scope, Not Included in v1, Open Decisions, Who Provides What and What Done Looks Like.
- Add Markdown download and Copy WhatsApp Summary actions connected to the saved version.
- Build a change request form and side-by-side v1/v2 view. Show additions, removals, status and the builder's manual time/cost note.
- Show the approved version as read-only and label pending changes.

### Done when
- [ ] All five sections render from saved data.
- [ ] Download and copy actions use the selected version.
- [ ] Online payment appears in v2 while v1 remains visible.
- [ ] Screenshots cover desktop and phone layouts.

---

## 11. [Person 2] Implement change versions and exports

- **Owner** Person 2
- **Depends on** Issue 8
- **Branch** feat/version-diffs-exports

### Deliverables
- Create a new draft from an approved version when a change is requested. Preserve the original snapshot.
- Compare scope, exclusions, open decisions and responsibilities. Return additions and removals with a builder-entered time/cost note.
- Generate Markdown and WhatsApp text from the selected saved version. Keep v2 pending until explicit client approval.
- Add tests for the payment change, immutable v1, v2 approval and export contents.

### Done when
- [ ] Adding online payment creates a separate v2 draft with a readable diff.
- [ ] v1 is unchanged after v2 is created and approved.
- [ ] Exports match the chosen version and include all five sections.
- [ ] Person 1 can render the diff and export responses without manual edits.

---

## 12. [Person 3] Verify the live release and rehearse the demo

- **Owner** Person 3
- **Depends on** Issues 6, 9, 10 and 11
- **Branch** chore/release-validation

### Deliverables
- Check the landing page, calls to action and workspace at desktop and phone widths. Verify keyboard navigation, readable contrast and reduced-motion behavior. Share screenshots of visual defects with Person 1.
- Run the ten-request evaluation and compare with a single-prompt baseline when available. Record gaps, false confirmations, latency and limitations.
- Test the deployed bakery flow on desktop and phone, including keyboard use, meaning checks, deletion, exports and the payment change.
- Time client completion against the two-minute target. Record effort choices and whether the meaning check catches a mistake.
- Collect feedback with permission, fix or log defects, and prepare a three-minute script and fallback recording or screenshots.

### Done when
- [ ] The live URL completes the flow with persistent data in a fresh session.
- [ ] Ten cases have observed results. Report missed targets and unavailable measurements honestly.
- [ ] The demo fits three minutes and shows evidence, approval, export and v2.
- [ ] README contains the live URL, setup instructions and test report links.
