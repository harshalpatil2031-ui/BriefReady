# BriefReady Testing Guide

Automated checks for **Issue #6** (`test/core-integration`). All tests run **deterministically offline** with no live AI provider key and no Supabase database required.

## Commands

```bash
# Run all unit and API integration tests
pnpm test

# Run TypeScript type checking
pnpm exec tsc --noEmit
```

## Test Configuration

- [`vitest.config.ts`](./vitest.config.ts) maps the `@/` path alias to `./src` so Next.js API route handlers run directly inside Vitest (`node` environment).

## Test Suites

| File | Coverage |
| :--- | :--- |
| [`src/lib/analysis.test.ts`](./src/lib/analysis.test.ts) | Chat cleaning, speaker roles, quote matching, vague words, ranking cap, and exclusions |
| [`src/lib/versions.test.ts`](./src/lib/versions.test.ts) | Immutable v1 snapshots, v2 draft creation/approval, diffs, and Markdown/WhatsApp exports |
| [`src/lib/core-fixtures.test.ts`](./src/lib/core-fixtures.test.ts) | All 10 fixtures from [`fixtures/requests.json`](./fixtures/requests.json): verbatim quote checks, `nonConfirmedTraps` never confirmed, vague words (`05-vague-deadline`), conflicting speakers (`07-conflicting-messages`), shared assumptions (`08-shared-assumption`), `decideLater` & `meaningCorrection` (`09-client-correction`), input validation, and mocked provider-failure fallback to labeled `demo` mode |
| [`src/app/api/briefs/integration.test.ts`](./src/app/api/briefs/integration.test.ts) | End-to-end API route flow using an in-memory `@/lib/store` mock: create (`01-bakery`) → auth (`403`) → builder review (downgrades forged `confirmed` evidence) → share links → client answers (`decideLater`, `meaningCorrection`, `400` invalid IDs) → approve v1 → `409` immutability guards → create v2 change request (online payment) → Markdown & WhatsApp exports (all 5 sections) → delete brief (`404` afterward) |

## Failure Reproduction Template

If a test fails or you uncover a bug in application code, log it with:

```markdown
### Bug / Failure Report
- **Test file & case:** e.g., `src/app/api/briefs/integration.test.ts` — ...
- **Branch / Commit:**
- **Command run:** `pnpm test`
- **Expected behavior:**
- **Actual behavior:**
- **Reproduction steps:**
  1.
  2.
- **Owner notified:** Person 1 / Person 2
```
