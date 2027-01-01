# BriefReady Test Fixtures

This folder contains **10 fictional client request fixtures** prepared for **Issue #3** (`test/request-fixtures`). They align with the evidence statuses defined in [`src/lib/contract.ts`](../src/lib/contract.ts) (`confirmed`, `unclear`, `missing`, `silent_assumption`) and the demo bakery chat in [`src/lib/sample-bakery.ts`](../src/lib/sample-bakery.ts).

## Files

- [`requests.json`](./requests.json) — Machine-readable JSON dataset with all 10 fixtures, verbatim client statements, expected gaps, vague-word expectations, and non-confirmed traps.
- [`index.ts`](./index.ts) — Typed TypeScript export (`REQUEST_FIXTURES`, `BAKERY_FIXTURE`, `getFixtureById`) for tests and demos without altering `tsconfig.json` or `package.json`.

## Fixture Index

| ID | Title | Format | Scenario |
| :--- | :--- | :--- | :--- |
| `01-bakery` | Crumb & Hearth Bakery Website | `chat` | Messy bakery chat (matches `SAMPLE_BAKERY_CHAT` demo path) |
| `02-portfolio` | Kiran Rao Architecture Portfolio | `paragraph` | Freelancer / agency portfolio site |
| `03-store` | Narmada Loom Handloom Online Store | `chat` | Small online store / e-commerce |
| `04-booking-app` | Solace Physio Clinic Booking App | `paragraph` | Appointment / service booking app |
| `05-vague-deadline` | PulseFit Studio Landing Page | `paragraph` | Vague deadline and buzzwords (`soon`, `quick`, `modern`, `simple`, `ASAP`) |
| `06-missing-content` | Greenleaf Solar Company Redesign | `paragraph` | Missing copy, photos, domain, and final branding |
| `07-conflicting-messages` | SpiceRoute Tiffin Service App | `chat` | Multi-speaker chat with contradicting budget/scope requirements |
| `08-shared-assumption` | Vertex Legal Advisory Microsite | `paragraph` | Shared silent assumptions (content, domain, delivery, payment terms) |
| `09-client-correction` | BrightLeaf Tuition Student Portal | `chat` | Wrong builder assumption triggering `"That's not what I meant!"` |
| `10-later-change` | Crumb & Hearth Bakery — v2 Online Payment Change | `chat` | Approved v1 baseline followed by a v2 online payment change request |

## How to Use These Fixtures

### For Person 1 (UI / Flows — Issues #1, #4, #7, #10)
- Use `01-bakery` as the canonical demo flow from request entry through builder review, client approval, export, and v2 change (`10-later-change`).
- Paste `rawInput` values from `05-vague-deadline`, `07-conflicting-messages`, and `09-client-correction` to verify that vague-word warnings, conflicts, and `"That's not what I meant"` corrections scan clearly on desktop and phone widths.
- Verify that items in `nonConfirmedTraps` are never styled or labeled as `Confirmed`.

### For Person 2 (Cleaning / Evidence / Three Builders — Issues #2, #5, #8, #11)
- Feed each fixture's `rawInput` through chat cleaning and speaker/timestamp normalization (`format` indicates `"chat"` vs. `"paragraph"`).
- Assert that every `Confirmed` evidence item quotes an exact substring from `rawInput` (see `explicitClientStatements`).
- Assert that items in `nonConfirmedTraps` (especially builder-only claims from `01-bakery`, `03-store`, and `09-client-correction`) never become `Confirmed`.
- Check that `expectedGaps.silentAssumptions` surface even when all three builder plans agree (especially `08-shared-assumption`).
- Use `10-later-change` to verify v1 immutability and readable v1 → v2 diffs.

## Team Review Note: Bakery Demo Wording & Evidence Expectations

Fixture `01-bakery` intentionally uses the exact `SAMPLE_BAKERY_CHAT` wording from `src/lib/sample-bakery.ts`. Please review and confirm:
1. **Confirmed quotes** — Only client statements (e.g., Pune shop pickup, logo PDF ready) are valid `Confirmed` evidence.
2. **Builder-only traps** — Rohan's suggestions (`Razorpay`, `delivery tracking`, using Instagram photos and writing copy) must remain `Unclear` or `Silent Assumption`, never `Confirmed`.
3. **Vague words** — `modern`, `simple`, `clean`, `soon`, `quickly`, and `easily` should be flagged for clarification.
4. **v1 → v2 continuity** — Fixture `10-later-change` continues the same Crumb & Hearth story so the live demo path (approve v1 → propose online payment in v2) stays consistent.
