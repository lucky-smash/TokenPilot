# Project Status — Read This First Next Session

**Last updated:** 2026-12-25
**Development day just closed:** Day 4 — 2026-12-25 (0.75 actual hours)
**Next development day:** Day 5 — 2026-12-26
**Assignment deadline:** release date + 6 days at 11:59 PM IST. The PDF omits the release date; verify it from the original assignment communication.

## Current progress

Day 3 closed at 1.5 actual hours. Day 4 closed at 0.75 actual hours and consisted primarily of customer discovery, dashboard manual verification, and review of the proposed pricing/optimization direction. No new product functionality was implemented. Lakshit's learning and challenge reflection is recorded in `BUILD_LOG.md`.

The public landing page is at `/`, and the application dashboard is at `/app`. The dashboard has active Overview and Workloads navigation, monthly and annualized baseline summary cards, and a compact workload table with an add/edit form. Unimplemented model comparisons, optimization recommendations, and reports are hidden. Lint, typecheck, production build, and HTTP 200 checks for both routes passed on Dec 24. On Dec 25, Lakshit reported that every item in the consolidated manual dashboard checklist passed, including baseline, add/edit/cancel/remove/last-row/reset behavior, and mobile usability.

The single-workload cost formula and browser calculations were manually reviewed; pre-dashboard multi-workload add/edit/remove/aggregate/reset behavior was also manually checked. These checks do not verify the current dashboard editor.

## Customer discovery — 2026-12-25 update

Three former SolutionBowl colleagues were contacted; all three have responded. Lakshit personally held one genuine 10-minute technical discussion with the CTO, who agreed to answer WhatsApp questions; detailed written answers are pending. Lakshit recalls a comment about model choice depending on project requirements and an intermediate model, but does not recall the mechanism. This recollection is not a confirmed finding or quote. The COO requested and received five business-oriented questions. The former AI engineering colleague received five concise developer-oriented questions after saying he was busy. Their answers are pending. Current count: **3 contacted, 3 responses, 1 discussion, 0/3 fully documented qualifying interviews**. See the anonymous tracker in `CUSTOMER_CONVERSATIONS.md`; private screenshots remain outside the repository.

Lakshit estimates that SolutionBowl has operated for about 10 years and has 60–70 technical staff. This is his unverified estimate, not an independently confirmed company fact.

## Exact next task

Resume the pricing-catalogue and optimization-engine proposal. Lakshit reviewed the direction but has not explicitly approved implementation. Confirm any requested changes and obtain explicit approval before application-code edits. After approval, implement the sourced catalogue, deterministic engine, no-double-counting savings ledger, and automated tests, recording only verified results.

## Dashboard verification checklist — passed per Lakshit, 2026-12-25

- `/` remains a separate public landing page, and its CTA opens `/app`.
- `/app` starts with one synthetic workload, **$100/month**, and **$1,200 annualized**.
- Add a default workload and save; verify row count and combined totals.
- Edit one row and save; verify only that row changed and totals recalculate.
- Cancel an edit and verify saved values/totals stay unchanged.
- Remove a row and verify totals; the final row cannot be removed.
- Set the default workload's output rate to $10/M and expect $150/month; reset to one synthetic row at $100/month.
- At mobile width, verify navigation, summary cards, table, and editor are usable.

Pre-dashboard tests, reported by Lakshit: original single-row baseline $100/month, doubled request count $200/month, zero requests $0/month, changed output price $150/month, and reset $100/month. Multi-row tests before redesign: $100 for one row, $200 after adding a default row, $300 after setting the second row to 20,000 requests, $100 after removing it, last-row protection, and reset to $100.

## Implementation status and AI-assisted code to review

- `src/lib/cost.ts`: `safeNonNegative` and `calculateWorkloadCost` provide deterministic input/output baseline cost calculations. Lakshit has walked through the function and compared results but says parts of the implementation remain difficult to understand; continue mentoring rather than assuming mastery.
- `src/data/pricing.ts`: one editable OpenAI `gpt-6.1-terra` Standard short-context preset, input $1/M and output $5/M, checked 2026-12-22. No multi-provider pricing catalogue exists.
- `src/app/workload-calculator.tsx`: AI-assisted workload array, per-row estimates, total aggregation, and redesigned table/editor. Lakshit reports that the current editor actions passed the consolidated manual checklist on Dec 25.
- `src/app/page.tsx`, `src/app/app/page.tsx`, and `src/app/globals.css`: AI-assisted public landing page/dashboard shell/responsive styles. Routes responded with HTTP 200 on Dec 24; Lakshit reports that the mobile layout passed manual review on Dec 25.
- Workload state exists only in browser memory and resets on reload. No persistence, model-selection catalogue, task/quality fields, optimization levers/recommendations, AI intake, schema validation, LLM endpoint, rate limit, report storage/sharing, or automated assignment tests are implemented.
- No implementation was interrupted midway. The current incomplete work is verification and understanding of the redesigned dashboard editor.

## Assignment requirements snapshot

- MVP-1: partial — multiple workload rows and request/token/rate inputs exist and the redesigned dashboard checklist passed manual review; provider catalogue, task/quality fields, and persistence are missing.
- MVP-2: not implemented — no LLM intake, validation, fallback, or product prompt.
- MVP-3: partial — deterministic baseline token cost only; optimization engine and recommendations are not implemented.
- MVP-4–6: not implemented.
- Customer interviews: 0/3 fully documented qualifying interviews. One 10-minute discussion happened; written answers are pending.
- Assignment automated tests, CI, deployment, Lighthouse, final evidence, GTM, unit economics, model tiers, and final submission remain pending.
- Git commits currently span Dec 22, Dec 23, and Dec 24; the assignment asks for at least five distinct commit days within six days. The exact assignment release/deadline date remains unverified.

## Git handover

The Day 4 documentation checkpoint `804b8db` (`docs: record day 4 customer discovery and project checkpoint`) was pushed to `origin/main` on 2026-12-25. It records customer discovery, dashboard manual verification, and no new product functionality. A follow-up documentation commit records Lakshit's Day 4 reflection. Four distinct commit days are recorded through Dec 25; one more is needed for the assignment's five-day requirement. No product implementation was performed on Day 4.
