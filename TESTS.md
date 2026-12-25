# Tests

## Automated tests

No tests exist yet. The assignment requires at least eight, including five cost-engine cases and two LLM-output validation cases. Add each test's file, behavior, and command here when implemented.

## Current checks

Verified on 2026-12-23: `npm run lint`, `npm run typecheck`, and `npm run build` all passed. An earlier typecheck/build exposed literal inference for the editable price state; annotating it as `number` fixed it. `npm audit` previously reported zero vulnerabilities after the PostCSS override.

Verified on 2026-12-24 after multi-workload and dashboard changes: `npm run lint`, `npm run typecheck`, and `npm run build` all passed; both `/` and `/app` returned HTTP 200. Lakshit manually verified the original single-workload baseline/rate/zero/reset calculations and multi-row add/edit/remove/last-row/reset totals before the dashboard UI restructure. On 2026-12-25, Lakshit reported that all items in the consolidated manual dashboard checklist passed, including initial baseline, add/save, edit/save, cancel, remove, final-row protection, reset, and mobile usability. This was a manual browser check; no automated tests were run or added.

No automated assignment tests exist yet. The assignment still requires at least eight automated tests, including cost-engine and LLM-output validation coverage.
