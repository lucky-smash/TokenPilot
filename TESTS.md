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

The two validation cases cover local persisted workload data, not LLM output. MVP-2 and its LLM-output schema do not exist yet, so LLM validation tests remain pending and must not be represented as complete. Run the suite with `npm test` (Node's built-in test runner with experimental TypeScript stripping; no test dependency was added).

## Current checks

Verified on 2026-12-23: `npm run lint`, `npm run typecheck`, and `npm run build` all passed. An earlier typecheck/build exposed literal inference for the editable price state; annotating it as `number` fixed it. `npm audit` previously reported zero vulnerabilities after the PostCSS override.

Verified on 2026-12-24 after multi-workload and dashboard changes: `npm run lint`, `npm run typecheck`, and `npm run build` all passed; both `/` and `/app` returned HTTP 200. Lakshit manually verified the original baseline and multi-row calculations. On 2026-12-25, he reported the prior dashboard checklist passed. On 2026-12-26, `npm run lint` passed with no lint output, `npm run typecheck` passed, `npm test` passed all 11 tests (0 failed), and `npm run build` completed successfully with static `/` and `/app` routes. Day 5 manual workload, optimization, persistence, validation, and reset results are recorded below.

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

Ran `npm test`: **11 passed, 0 failed**. This confirms the automated cost-engine and stored-input validation cases only; it does not establish official pricing accuracy, model quality, or completion of the still-unimplemented LLM-output validation tests.
