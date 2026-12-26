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

Verified on 2026-12-24 after multi-workload and dashboard changes: `npm run lint`, `npm run typecheck`, and `npm run build` all passed; both `/` and `/app` returned HTTP 200. Lakshit manually verified the original baseline and multi-row calculations. On 2026-12-25, he reported the prior dashboard checklist passed. On 2026-12-26, `npm run lint` passed with no lint output, `npm run typecheck` passed, `npm test` passed all 11 tests (0 failed), and `npm run build` completed successfully with static `/` and `/app` routes. The new Day 5 browser persistence and optimization checklist remains pending.
