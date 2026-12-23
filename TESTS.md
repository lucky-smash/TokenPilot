# Tests

## Automated tests

No tests exist yet. The assignment requires at least eight, including five cost-engine cases and two LLM-output validation cases. Add each test's file, behavior, and command here when implemented.

## Current checks

Verified on 2026-12-23: `npm run lint`, `npm run typecheck`, and `npm run build` all passed. An earlier typecheck/build exposed literal inference for the editable price state; annotating it as `number` fixed it. Lakshit has viewed the calculator in the browser, but the planned reset/zero/doubled-volume manual checks are incomplete. An earlier HTTP smoke check returned 200. `npm audit` previously reported zero vulnerabilities after the PostCSS override. No automated assignment tests exist yet.
