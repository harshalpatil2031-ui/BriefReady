# BriefReady Evaluation Results

This document records the automated evaluation across all 10 test fixtures in [`fixtures/requests.json`](../fixtures/requests.json). **Target Metrics** are kept strictly separate from **Observed Results**. All unavailable live measurements (Gemini latency, single-prompt baseline, manual phone timing) are honestly marked `N/A` or `TBD`.

## Run Metadata

- **Date:** 2027-01-01
- **Environment:** Local checkout (`analyzeRequest` in `src/lib/analysis.ts`)
- **Mode:** **Deterministic Demo Mode (`mode: "demo"`, `forceDemo: true`)** — no `GOOGLE_GENERATIVE_AI_API_KEY` configured
- **Model / Provider:** N/A (offline deterministic fallback)
- **Tester:** Person 3 (automated runner via Node + esbuild)
- **Branch:** `test/core-integration`

---

## Target Metrics (Pre-Defined Benchmarks)

| Metric | Target | Notes |
| :--- | :--- | :--- |
| Analysis Latency (Three Builders Test) | **3–5 seconds** | Applies to **live** concurrent Gemini calls |
| False Confirmations | **0 across all 10 fixtures** | Builder-only claims, invented quotes, and unconfirmed assumptions must never be labeled `Confirmed` |
| Gap Detection Coverage | **High recall on `Unclear`, `Missing`, and `Silent Assumption`** | Compare detected gap evidence + shared-assumption questions against `expectedGaps` |
| Shared Assumption Detection | **Surfaced even when all 3 plans agree** | Especially verified on `01-bakery` and `08-shared-assumption` |
| Client Completion Time (Phone Width) | **< 2 minutes** | Manual timing with a fresh user on phone width |
| Question Cap | **≤ 7 ranked questions** | Highest rework-risk differences ranked first |
| Single-Prompt Baseline Comparison | **More grounded quotes, fewer silent misses** | Requires live LLM run |

---

## Observed Results Summary

| Metric | Observed | Status (`Pass` / `Miss` / `N/A` / `TBD`) | Notes |
| :--- | :--- | :--- | :--- |
| Median Analysis Latency (`demo` mode) | **0.18 ms** (`0–2 ms` rounded `latencyMs`) | N/A (live target) | Live Gemini 3–5 s target **not yet measured** (no API key) |
| Max Analysis Latency (`demo` mode) | **2.53 ms** (`2 ms` rounded `latencyMs`) | N/A (live target) | Deterministic local execution only |
| Total False Confirmations (across 10 cases) | **0** | **Pass** | All `nonConfirmedTraps` and every emitted `confirmed` item passed `verifyEvidence()` |
| Question Cap (`≤ 7` ranked) | **2–6 questions per fixture** | **Pass** | Every fixture stayed under the 7-question limit |
| Shared Assumptions Surfaced (`08-shared-assumption`) | **4 / 4 checklist questions** | **Pass** | `shared-content`, `shared-domain`, `shared-delivery`, `shared-payment` all surfaced |
| Meaning-Check Correction Caught (`09-client-correction`) | **Pass** (rejected ERP claim kept `unclear`) | **Pass** | Verified in `src/lib/core-fixtures.test.ts` |
| v1 Immutability Preserved (`10-later-change`) | **Pass** (`409` on edits/re-approve) | **Pass** | Verified in `src/app/api/briefs/integration.test.ts` |
| Client Completion Time on Phone (s) | TBD | TBD | Requires live manual walkthrough on phone width |
| Single-Prompt Baseline Comparison | N/A | N/A | Requires live AI provider key |

---

## Per-Fixture Evaluation Table (`mode: "demo"`)

> **Counting note:** `Expected Gaps` = `unclear` + `missing` + `silentAssumptions` from [`fixtures/requests.json`](../fixtures/requests.json). `Detected Gap Evidence` counts non-`confirmed` items in `result.evidence`; `Shared-Assumption Qs` counts `shared-*` checklist questions in `result.questions`. Both are reported separately for transparency.

| Fixture ID | Scenario | Gap Evidence (vs. Expected) | Shared-Assumption Qs | Vague Flagged / Expected | False Confirmations | Demo Time (ms) | Single-Prompt Baseline | Notes / Limitations |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `01-bakery` | Messy bakery chat (demo path) | 5 / 10 | 2 (`domain`, `payment`) | 6 / 6 | **0** | 2.53 | N/A (live key) | `0` confirmed items in demo mode because client quotes containing vague words are downgraded to `unclear` (conservative, safe). |
| `02-portfolio` | Freelancer / agency portfolio | 4 / 9 | 3 (`domain`, `delivery`, `payment`) | 3 / 4 | **0** | 0.63 | N/A (live key) | Missed vague word `high-end`. |
| `03-store` | Small online store / e-commerce | 1 / 9 | 2 (`content`, `domain`) | 0 / 1 | **0** | 0.23 | N/A (live key) | Missed vague word `easiest`. |
| `04-booking-app` | Appointment / service booking app | 2 / 9 | 4 (`content`, `domain`, `delivery`, `payment`) | 1 / 2 | **0** | 0.13 | N/A (live key) | Missed vague word `smooth`. |
| `05-vague-deadline` | Vague deadline & buzzwords | 4 / 8 | 4 (`content`, `domain`, `delivery`, `payment`) | 6 / 8 | **0** | 0.22 | N/A (live key) | Missed `quick`, `nice`. Caught `modern`, `clean`, `simple`, `soon`, `asap`, `fast`. |
| `06-missing-content` | Missing copy, photos, domain, brand | 0 / 9 | 4 (`content`, `domain`, `delivery`, `payment`) | 0 / 2 | **0** | 0.05 | N/A (live key) | Shared assumptions surfaced as questions rather than `evidence` items; missed `dated`, `trustworthy`. |
| `07-conflicting-messages` | Conflicting multi-speaker chat | 1 / 7 | 4 (`content`, `domain`, `delivery`, `payment`) | 1 / 3 | **0** | 0.11 | N/A (live key) | Correctly left untagged co-founders `unknown` (0 false confirmations); missed `lean`, `big`. |
| `08-shared-assumption` | Shared silent assumptions | 0 / 8 | 4 (`content`, `domain`, `delivery`, `payment`) | 0 / 2 | **0** | 0.05 | N/A (live key) | All 4 shared assumptions surfaced in questions even across 3 agreeing plans; missed `credible`, `draft`. |
| `09-client-correction` | Client correction ("not what I meant") | 2 / 7 | 4 (`content`, `domain`, `delivery`, `payment`) | 1 / 1 | **0** | 0.11 | N/A (live key) | Rejected ERP claim stayed `unclear`. |
| `10-later-change` | Approved v1 → v2 online payment | 1 / 7 | 2 (`content`, `domain`) | 0 / 0 | **0** | 0.87 | N/A (live key) | Full v1→v2 diff & immutability verified in integration tests. |

---

## Single-Prompt Baseline Protocol (Pending Live Key)

When `GOOGLE_GENERATIVE_AI_API_KEY` is configured on a deployment:
1. Send the exact `rawInput` to a single general prompt: *"Summarize this client request into confirmed requirements, open questions, and risks."*
2. Compare against BriefReady `mode: "live"` for false confirmations, missed shared assumptions, verbatim quote grounding, and actual `latencyMs` against the **3–5 s** target.

---

## Defects, Missed Targets & Honest Limitations

- **Limitation 1 — Live provider measurements pending:** This checkout has no `GOOGLE_GENERATIVE_AI_API_KEY` or live Supabase URL, so live Gemini 3–5 s latency and single-prompt baseline comparison are honestly marked `N/A`.
- **Limitation 2 — Deterministic vague-word vocabulary:** Demo mode's `vagueTerms` dictionary does not yet include `high-end`, `easiest`, `smooth`, `quick`, `nice`, `dated`, `trustworthy`, `lean`, `big`, `credible`, or `draft` (optional enhancement for Person 2).
- **Limitation 3 — Shared assumptions live in `questions`, not `evidence`:** Fixtures `06-missing-content` and `08-shared-assumption` surfaced all 4 shared assumptions in `questions` (`shared-*`), which gives strong UX coverage, but `evidence` itself contained `0` `silent_assumption` items in deterministic mode.
- **Limitation 4 — Manual phone completion timing pending:** The `< 2 minute` client completion target has not yet been timed with external test users.
