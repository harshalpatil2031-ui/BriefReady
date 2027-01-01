# BriefReady Evaluation Results Template

This document tracks how BriefReady performs across the 10 test fixtures in [`fixtures/requests.json`](../fixtures/requests.json). **Target Metrics** are kept strictly separate from **Observed Results** — fill in observed values honestly during live testing (Issue #12) and mark unavailable measurements as `N/A`.

## Run Metadata

- **Date:** TBD
- **Environment / URL:** TBD (`local` / preview URL)
- **Mode:** TBD (`live` / `demo`)
- **Model / Provider:** TBD
- **Tester:** TBD
- **Commit / Branch:** TBD

---

## Target Metrics (Pre-Defined Benchmarks)

| Metric | Target | Notes |
| :--- | :--- | :--- |
| Analysis Latency (Three Builders Test) | **3–5 seconds** | Concurrent model calls; record cold vs. warm runs |
| False Confirmations | **0 across all 10 fixtures** | Builder-only claims, invented quotes, and unconfirmed assumptions must never be labeled `Confirmed` |
| Gap Detection Coverage | **High recall on `Unclear`, `Missing`, and `Silent Assumption`** | Compare detected gaps against `expectedGaps` in each fixture |
| Shared Assumption Detection | **Surfaced even when all 3 plans agree** | Especially verified on `01-bakery` and `08-shared-assumption` |
| Client Completion Time (Phone Width) | **< 2 minutes** | Time a fresh user answering questions and approving v1 |
| Question Cap | **≤ 7 ranked questions** | Highest rework-risk differences ranked first |
| Single-Prompt Baseline Comparison | **More grounded quotes, fewer silent misses** | Qualitative + count comparison against a plain single-prompt summary |

---

## Observed Results Summary (Fill After Live Run)

| Metric | Observed | Status (`Pass` / `Miss` / `TBD`) | Notes |
| :--- | :--- | :--- | :--- |
| Median Analysis Latency (s) | TBD | TBD | |
| Max Analysis Latency (s) | TBD | TBD | |
| Total False Confirmations (across 10 cases) | TBD | TBD | |
| Fixtures with Missed Shared Assumptions | TBD | TBD | |
| Client Completion Time on Phone (s) | TBD | TBD | |
| Meaning-Check Correction Caught (`09-client-correction`) | TBD | TBD | |
| v1 Immutability Preserved (`10-later-change`) | TBD | TBD | |

---

## Per-Fixture Evaluation Table

For each fixture, compare BriefReady's output against `explicitClientStatements`, `expectedGaps`, and `nonConfirmedTraps` in [`fixtures/requests.json`](../fixtures/requests.json).

| Fixture ID | Scenario | Detected Gaps (vs. Expected) | False Confirmations | Analysis Time (s) | Single-Prompt Baseline Comparison | Notes / Limitations |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `01-bakery` | Messy bakery chat (demo path) | TBD / 10 | TBD | TBD | TBD | |
| `02-portfolio` | Freelancer / agency portfolio | TBD / 9 | TBD | TBD | TBD | |
| `03-store` | Small online store / e-commerce | TBD / 9 | TBD | TBD | TBD | |
| `04-booking-app` | Appointment / service booking app | TBD / 9 | TBD | TBD | TBD | |
| `05-vague-deadline` | Vague deadline & buzzwords | TBD / 8 | TBD | TBD | TBD | |
| `06-missing-content` | Missing copy, photos, domain, brand | TBD / 9 | TBD | TBD | TBD | |
| `07-conflicting-messages` | Conflicting multi-speaker chat | TBD / 7 | TBD | TBD | TBD | |
| `08-shared-assumption` | Shared silent assumptions | TBD / 8 | TBD | TBD | TBD | |
| `09-client-correction` | Client correction ("not what I meant") | TBD / 7 | TBD | TBD | TBD | |
| `10-later-change` | Approved v1 → v2 online payment | TBD / 7 | TBD | TBD | TBD | |

> **Counting note:** The denominator in `Detected Gaps (vs. Expected)` counts `unclear` + `missing` + `silentAssumptions` items in `fixtures/requests.json` (excluding `vagueWords`, which you can note separately in `Notes / Limitations`).

---

## Single-Prompt Baseline Protocol

To run a fair comparison on each fixture:
1. Send the exact `rawInput` to a single general prompt: *"Summarize this client request into confirmed requirements, open questions, and risks."*
2. Count:
   - Claims incorrectly treated as confirmed (**false confirmations**)
   - Silent assumptions missed (content, domain, delivery, payment, approvals)
   - Whether exact verbatim quotes were preserved vs. paraphrased
3. Record key differences in the **Single-Prompt Baseline Comparison** column above.

---

## Defects, Missed Targets & Honest Limitations

Log any missed targets, demo-mode fallbacks, or unavailable measurements here without hiding gaps:

- **Defect / Limitation 1:** TBD
- **Defect / Limitation 2:** TBD
- **Defect / Limitation 3:** TBD
