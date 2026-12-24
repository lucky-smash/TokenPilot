# Project Status — Read This First Next Session

**Last updated:** 2026-12-24

**Development day just closed:** Day 3 — 2026-12-24 (1.5 actual hours)
**Next development day:** Day 4 — 2026-12-25
**Assignment deadline:** release date + 6 days at 11:59 PM IST. The PDF omits the release date; verify it from the original assignment communication.

## Day 3 closeout

Lakshit continued learning the deterministic calculator, manually checked the original single-workload math, and verified multi-workload totals before the UI restructure. He reports that parts of the calculation implementation remain difficult to understand; do not treat generated code as understood merely because it works. His genuine learning, challenge, and 1.5 hours are in Day 3 of `BUILD_LOG.md`.

The public landing page is now at `/`; the application dashboard is at `/app`. The dashboard has Overview and Workloads navigation, monthly and annualized cost cards, and a compact workload table with add/edit/remove controls. Unimplemented comparisons, recommendations, and reports are hidden. Lint, typecheck, production build, and HTTP 200 checks for both routes passed. **The redesigned dashboard table/editor and responsive layout have not yet been manually verified.**

Customer discovery began on 2026-12-24: three former SolutionBowl colleagues were contacted individually, two responded, and **0/3 qualifying interviews are complete**. One asked to connect on Dec 25; the exact time is unconfirmed. One said he was busy and would get back soon. One response is pending. The privacy-safe tracker is `CUSTOMER_CONVERSATIONS.md`; private screenshots and identifying details are excluded.

## Start Day 4 here

1. Read `AGENTS.md`, this file, `REQUIREMENTS.md`, `BUILD_LOG.md`, `ARCHITECTURE.md`, `TESTS.md`, the relevant `PROMPTS.md` entry, and recent Git history/status.
2. First guide the dashboard manual checks below, one at a time, and record Lakshit's actual observations.
3. Check whether Jattin Sir is available to connect; no meeting time is confirmed. Continue genuine outreach and keep completed interviews at 0/3 until qualifying conversations happen.
4. Then explain the calculator state and formula again where needed. Propose pricing catalogue and core optimization work with concept/data-flow/file explanations and wait for explicit approval before meaningful app changes.
5. Do not ask for Day 4 hours or final reflections until Lakshit explicitly says he is closing that development day.

## Dashboard manual checks pending

- At `/`, confirm the public landing page is separate and its CTA opens `/app`.
- At `/app`, confirm one synthetic workload shows $100/month, $1,200 annualized, and one workload.
- Add a workload, save it, and check the row count and combined monthly/annual totals.
- Edit a row and save; confirm only that row changes and the totals recalculate.
- Start an edit and cancel; confirm existing values/totals remain unchanged.
- Remove a row and verify totals; verify Remove is disabled for the last remaining row.
- Change the output rate to $10/M on the default 10,000-request workload and expect $150/month; reset and expect one synthetic row at $100/month.
- Check that the sidebar, summary cards, workload table, and editor remain usable at mobile width.

Previous checks on the pre-dashboard calculator were owner-confirmed: baseline $100/month; doubled request count $200/month; zero requests $0/month; output rate changed to $10/M yields $150/month; reset returns $100/month. Pre-redesign multiple-workload checks confirmed $100 for one row, $200 after adding a default row, $300 after setting the second row to 20,000 requests, $100 after removing it, last-row protection, and reset to $100. These do not replace checking the redesigned editor.

## AI-assisted code and remaining limitations

- `src/lib/cost.ts`: `safeNonNegative` and `calculateWorkloadCost` calculate deterministic input/output baseline costs. Lakshit has walked through the function and checked results, but says he still wants to improve his understanding of the implementation.
- `src/data/pricing.ts`: one sourced editable starting preset. A multi-provider pricing catalogue is not implemented.
- `src/app/workload-calculator.tsx`: array of workload objects, per-row calculation, aggregate summaries, and the new table/editor. Multi-row behavior was verified before the restructure; the table/editor is pending manual verification.
- `src/app/page.tsx`: public landing page. `src/app/app/page.tsx`: dashboard shell. `src/app/globals.css`: responsive styling.
- Workload state is in browser memory and resets on reload. No persistence, model catalogue, task/quality fields, optimization recommendations, caching/batching/routing logic, saved reports, or customer account flow exists.
- No implementation is currently interrupted midway. The work is committed; the next incomplete item is manual verification of the redesigned dashboard.

## Customer discovery status

See `CUSTOMER_CONVERSATIONS.md`. Current count is 3 contacted, 2 responses, 0/3 completed qualifying interviews. No customer usage, expenditure, quotes, or product insights have been established.

## Assignment requirements snapshot

- MVP-1: partial. Multiple manual workload rows exist; model catalogue, task/quality fields, persistence, and dashboard interaction verification remain.
- MVP-2: not implemented.
- MVP-3: partial. Deterministic baseline token cost only; optimization levers/recommendations are not implemented.
- MVP-4–6: not implemented.
- Required assignment documentation exists but is not a complete submission. Automated assignment tests, CI, deployment, Lighthouse, evidence screenshots/video, GTM, unit economics, model tiers, and final deliverables remain.
- Git needs meaningful commits spanning at least five distinct days in the six-day assignment window; current history spans Dec 22, 23, and 24. Verify the release date/deadline because it is absent from the PDF.

## Git handover

Day 3's application checkpoint was committed and pushed as `276307d41c6b7682b2454a375190368899fc7a90` on 2026-12-24. This closeout adds only documentation; verify its new commit and remote synchronization after the requested push. Do not backdate.
