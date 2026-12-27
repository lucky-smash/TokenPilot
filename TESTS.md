# Tests

## Automated tests

`tests/optimization.test.mts` uses Node's built-in test runner and assertions. It covers:

1. At least 18 catalogue entries across all six providers.
2. Baseline per-million input/output token arithmetic and annualization.
3. Quality-floor filtering of alternatives.
4. Repeated-prefix cached input savings.
5. Batch discount on documented eligible models and no DeepSeek batch discount.
6. Cache and batch use separate cohorts when their overlap is unknown.
7. Routing and model-change savings on disjoint shares; a ledger identity asserts that component savings equal the actual provider-cost decrease (no double-counting).
8. Meterline's assumed 20% is applied once after provider levers.
9. Invalid stored model IDs, shares, and malformed JSON are rejected.
10. Missing, malformed, and empty stored workload records are rejected.
11. Unsupported tasks/quality values and invalid numeric inputs are rejected.
12. Deterministic recommendation chooses a cheaper model that meets the requested task-fit tier.
13. A current model below the requested tier is not preferred over a higher-cost alternative that meets the tier.
14. The current model is retained when no suitable alternative is cheaper; quality tier labels map from the catalogue score.

`tests/intake.test.mts` covers the MVP-2 extraction boundary:

1. Empty and over-limit intake text are rejected; ordinary text is trimmed.
2. Unrelated text can return only an empty workload list with an exact evidence excerpt.
3. A relevant but incomplete workload keeps unknown values as `null`.
4. Inconsistent classifications and workload arrays are rejected.
5. Invalid classifications, missing response properties, and unexpected response properties are rejected.
6. Evidence must be a non-empty, bounded, exact excerpt of the submitted input.
7. Missing/unexpected workload fields and model IDs outside the pricing catalogue are rejected.
8. Negative, fractional, unsafe, and non-finite token/request counts are rejected.
9. Unsupported task/quality values and out-of-range shares are rejected.
10. Workload count is constrained to 1–10 lines when classified as a workload.
11. The maximum Gemini request reservation rounds above the documented maximum model-token cost.
12. Ten worst-case reservations fit under the $5 daily cap; the next reservation is denied.
13. Budget boundary and invalid reservation values are rejected by the pure budget helper.

`tests/lead.test.mts` validates normalized email, optional lead fields, spend-band/intent/consent, unexpected fields, text and workload-count bounds, and sanitized public report snapshots. Snapshot tests assert private fields and extra keys are rejected and public JSON omits email, company, role, and custom workload names.

Run all tests with `npm test` (Node's built-in test runner with experimental TypeScript stripping; no test dependency was added). These tests validate the LLM response parser and input guard in code; they do not prove external Gemini availability or model extraction quality.

## Current checks

Verified on 2026-12-23: `npm run lint`, `npm run typecheck`, and `npm run build` all passed. An earlier typecheck/build exposed literal inference for the editable price state; annotating it as `number` fixed it. `npm audit` previously reported zero vulnerabilities after the PostCSS override.

Verified on 2026-12-24 after multi-workload and dashboard changes: `npm run lint`, `npm run typecheck`, and `npm run build` all passed; both `/` and `/app` returned HTTP 200. Lakshit manually verified the original baseline and multi-row calculations. On 2026-12-25, he reported the prior dashboard checklist passed. On 2026-12-26, `npm run lint` passed with no lint output, `npm run typecheck` passed, `npm test` passed all 11 tests (0 failed), and `npm run build` completed successfully with static `/` and `/app` routes. Day 5 manual workload, optimization, persistence, validation, and reset results are recorded below.

Verified on 2026-12-27 after MVP-2 code changes: `npm run lint` passed, `npm run typecheck` passed, `npm test` passed all 20 tests (0 failed), and `npm run build` passed with static `/` and `/app` plus dynamic `/api/workload-intake`. Node emitted its existing `MODULE_TYPELESS_PACKAGE_JSON` warning while stripping TypeScript for tests. A key value is now present in `.env.local`, and `git check-ignore -v .env.local` confirmed the file is ignored. These checks did not make a live Google request; the key's project billing status and owner browser verification remain unverified.

After the unrelated-intake fix on 2026-12-27, `npm test` passed all 24 tests (0 failed), `npm run lint` passed, `npm run typecheck` passed, and `npm run build` passed. Node again emitted the existing `MODULE_TYPELESS_PACKAGE_JSON` warning during tests. Lakshit separately reported all three regression scenarios in the manual table below as passing. These automated checks do not verify live Gemini classification or browser behavior, and broader edit/save/fallback checks remain pending.

After the MVP-4 result-presentation implementation on 2026-12-27, `npm test` passed all 27 tests (0 failed), `npm run lint` passed, `npm run typecheck` passed, and `npm run build` passed. Three automated tests cover recommendation choices; no automated or manual result claims visual browser behavior. Manual browser verification remains pending.

After MVP-5 implementation on 2026-12-27, `npm run build` completed successfully. The app compiled and Next.js completed its production route collection. The build does not connect to external Supabase or Resend services.

After MVP-5 source implementation on 2026-12-27: `npm test` passed **31 tests, 0 failed**; `npm run lint` passed; `npm run typecheck` passed; `npm run build` passed. The production build listed `/`, `/app`, dynamic `/api/reports`, dynamic `/api/workload-intake`, and dynamic `/r/[reportId]`. Node emitted its existing `MODULE_TYPELESS_PACKAGE_JSON` warnings under TypeScript stripping. These checks cover local validation and deterministic calculation only. They do not apply or execute the Supabase migration, test concurrent database RPC behavior, contact Resend, confirm inbox delivery, or verify report links with configured credentials. No live database/email call or exhaustive MVP-4/5/6 browser test is claimed.

## Day 5 manual browser checks — 2026-12-26

Lakshit reported seven scenarios supported by screenshots and two additional checks confirmed by him. The results below are observed application behavior and internal calculations; these checks do **not** validate external provider prices or actual model quality. Screenshot availability reflects a search of Desktop and Downloads on 2026-12-26: only the 100% batch scenario image was located. The other six reported screenshot files were not found, so no paths are inferred for them.

| Scenario | User-reported result | Evidence in repository |
|---|---|---|
| Baseline | Current **$100.00**; provider optimized **$10.70**; Meterline **$8.56**; annual savings **$1,097.28**. | Screenshot was reported; source file not located. |
| Requests doubled to 20,000 | Current **$200.00**; provider optimized **$21.40**; Meterline **$17.12**. | Screenshot was reported; source file not located. |
| Zero requests | All costs and savings returned **$0**. | Screenshot was reported; source file not located. |
| Routing disabled | Routing savings **$0**; provider optimized **$13.50**. | Screenshot was reported; source file not located. |
| Prompt cache 50%, routing and batch disabled | Cache savings **$3.38**; provider optimized **$10.13**. | Screenshot was reported; source file not located. |
| Batch eligibility 100%, routing and caching disabled | Batch savings **$6.75**; provider optimized **$6.75**; Meterline **$5.40**. | Screenshot found and cropped: [batch-100-percent.png](docs/screenshots/manual-testing/batch-100-percent.png). |
| Browser refresh | Workload and calculated values persisted after refresh. | Screenshot was reported; source file not located. |
| Negative input validation | Passed, as manually confirmed by Lakshit. | User-confirmed; no screenshot reported. |
| Reset example | Passed, as manually confirmed by Lakshit. | User-confirmed; no screenshot reported. |

During batch testing, routing savings first appeared because routing had not been set to 0%. Lakshit corrected that input and retested successfully. This was a test execution mistake, not a confirmed software defect. The available batch screenshot shows routing savings at $0.00 and batch savings at $6.75.

## Day 5 automated test run — 2026-12-26

Ran `npm test`: **11 passed, 0 failed** at Day 5 close. This confirmed the automated cost-engine and stored-input validation cases only; it did not establish official pricing accuracy or model quality. Day 6 added separate LLM-output validation tests, recorded above.

## Day 6 Gemini intake manual verification

Lakshit manually reported the following three regression scenarios as passed on 2026-12-27. No screenshot paths were supplied.

| Scenario | Input | User-reported actual result |
|---|---|---|
| Unrelated input | “I like playing video games and watching movies on weekends.” | The app rejected it, showed helpful feedback, and did not generate a fake workload. |
| Relevant but incomplete | “We use OpenAI for customer support automation.” | The app extracted a workload name, inferred Chat, left unknown fields blank, and kept Save disabled. |
| Ambiguous input | “I use AI sometimes for my work.” | The app requested more context and did not generate an irrelevant workload. |

The results above are owner-reported manual tests, separate from Codex-authored automated tests. Other browser checks remain pending: verify a detailed valid description can be reviewed/edited and saved; privacy warning; local persistence after accepted input; manual fallback; and provider/network failure feedback. Confirm the configured project remains on eligible Gemini Free tier without linked Cloud Billing; do not enable billing. If separately verifying missing-key fallback, blank `GEMINI_API_KEY` in `.env.local`, restart the server, submit a short description, and expect “AI intake is not configured” with manual input available; restore the local key afterward. Shared per-IP and daily-budget controls now call atomic Supabase RPCs, but they remain unverified until the migration and server configuration are applied.
