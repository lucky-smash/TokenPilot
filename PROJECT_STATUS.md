# Project Status — Read This First Next Session

**Last updated:** 2026-12-24

**Current development day:** Day 3 — 2026-12-24
**Assignment deadline:** release date + 6 days, 11:59 PM IST. The PDF has no release date; verify it from the original assignment message.

## Day 3 progress

Day 2's work was committed and pushed. On Day 3, Lakshit completed an interactive walkthrough of the deterministic cost calculation and React data flow, then manually verified the existing single-workload calculator in the browser. He observed $100/month at baseline, $200/month after doubling requests, $0/month with zero requests, $150/month after setting output pricing to $10/M, and $100/month after reset. These are owner-reported manual browser observations; no automated calculator test suite exists yet.

Customer discovery was initiated on 2026-12-24: three former SolutionBowl colleagues were contacted individually via WhatsApp. Two responses were received; a possible Dec 25 connection was suggested by one person, but no exact time is confirmed. There are 0/3 completed qualifying interviews. See `CUSTOMER_CONVERSATIONS.md`; names, screenshots, and private conversation content are intentionally excluded from the public tracker. Day 3 hours and personal reflections are still pending because the development session is ongoing.

Multiple-workload support was implemented after Lakshit explicitly approved it. Each row has its own name, monthly request count, input/output token averages, and editable input/output rates. Each row is passed through the existing deterministic calculator; the result panel sums per-row token totals and costs. Lint, typecheck, and production build passed. Lakshit manually confirmed: one row is $100/month; adding a default second row is $200/month; changing only the second row to 20,000 requests produces $300/month; removing it returns to $100/month; the last row's remove button is disabled; reset restores one synthetic row at $100/month.

After that verification, the approved UI restructuring separated the public landing page (`/`) from the application dashboard (`/app`). The dashboard now has active Overview and Workloads navigation, cost summary cards, a compact workload table, and an add/edit form. Model comparison, recommendation, and report destinations are hidden until implemented. Lint, typecheck, and production build passed; both routes returned HTTP 200. Manual testing of the new table-based add/edit/remove form is pending.

## Exact next step

The cost formula, `safeNonNegative`, `calculateWorkloadCost`, React state, and input-to-result data flow have been explained. The single-workload manual checks listed above are complete based on Lakshit's observations.

The prior multi-workload add/edit aggregation behavior was manually verified with Lakshit before the dashboard redesign. The new table and editor UI have not yet been manually checked. Customer outreach is active, but all three qualifying interviews remain incomplete.

## Start Day 3 here

1. Read `AGENTS.md`, this file, `REQUIREMENTS.md`, `BUILD_LOG.md`, `ARCHITECTURE.md`, relevant `PROMPTS.md` entries, and recent Git history/status.
2. Guide Lakshit through the dashboard's table-based add, save/edit, cancel, remove, last-row protection, reset, and responsive layout checks.
3. Preserve the deterministic calculation behavior; don't show fake metrics or inactive feature claims.
4. Keep all three qualifying customer interviews pending until they actually occur.

## AI-written code to review

These files contain AI-written code that still needs Lakshit's review/testing as noted:

- `src/data/pricing.ts` — `INITIAL_MODEL_PRICING`, OpenAI `gpt-6.1-terra` Standard short-context preset, $1 input / $5 output per 1M tokens (source and checked date recorded in `PRICING_SOURCES.md`).
- `src/lib/cost.ts` — `safeNonNegative` and `calculateWorkloadCost`. It multiplies monthly request volume by average input/output tokens, converts each token total to a per-million price, adds input/output cost, then annualizes monthly cost by ×12.
- `src/app/workload-calculator.tsx` — `WorkloadCalculator`, stores an array of workload rows, runs the deterministic cost function per row, and combines the results. The new dashboard table/editor interaction needs manual verification.
- `src/app/page.tsx` — public landing page only; links to `/app` and contains no fake cost chart.
- `src/app/app/page.tsx` — dashboard shell and active Overview/Workloads navigation.
- `src/app/globals.css` — restrained responsive landing and dashboard styles.

The calculator supports multiple manual workload lines and estimates baseline token charges only. It does not support the full provider/model catalogue, task/quality fields, persistence, caching, batching, routing, recommendations, or savings analysis. Those future destinations are not shown in navigation. Synthetic website-audit values are not Audaitly/SolutionBowl data.

## Completed manual verification (2026-12-24)

The screenshot observation used 20,000 requests, 5,000 input tokens, 1,000 output tokens, and edited prices of $100/$5 per 1M. The displayed $10,100/month matches that input calculation. The model label stayed on its preset despite the edited rate; note the mismatch, but do not fix it without approval.

Lakshit reported the expected results for each baseline, doubled-request, zero-request, changed-output-price, and reset check on the original single-workload calculator. The multi-row behavior was also checked before the dashboard redesign. The restructured dashboard table/editor controls still need manual browser checks.

## Day 1 work and technical issues

- Lakshit reported 3 actual hours. His learning and challenge are recorded in Day 1 of `BUILD_LOG.md`.
- On 2026-12-23, `npm run lint`, `npm run typecheck`, and `npm run build` all passed.
- Earlier typecheck/build failed because `useState` inferred price state as literal `1` and `5`; `useState<number>` fixed it.
- As of 2026-12-23, the full browser manual test had not yet been run; the single-workload checks were completed on 2026-12-24 and are recorded above.
- Initial npm/Git operations were denied in the restricted shell and succeeded with elevated access. Latest Next/ESLint scaffold packages warned against Node 22.12; Next 15/ESLint 9 were selected. An audited-safe TypeScript ESLint dependency still warns that it wants Node 22.13+.
- A PostCSS audit issue was resolved using an 8.5.23 override; latest audit reported zero vulnerabilities.
- Git initially lacked author email; Lakshit supplied a GitHub no-reply address. Initial repository commit was pushed successfully.
- Customer outreach began on 2026-12-24. Three former SolutionBowl colleagues were contacted; two responded, and 0/3 qualifying interviews are complete. See `CUSTOMER_CONVERSATIONS.md` for sanitized statuses. No customer insight or spend data is claimed.

## Requirements progress

- MVP-1: partial — multiple manual rows are implemented, but there is no model catalogue, task/quality fields, or persistence; dashboard table/editor browser checks are pending.
- MVP-3: partial — baseline deterministic input/output cost only, no optimization levers.
- MVP-2 and MVP-4–6: not implemented.
- Initial Day 1 setup and calculator are done. Customer outreach started on 2026-12-24; 3 people were contacted, 2 responded, and 0 qualifying conversations have been completed.
- Automated assignment tests, CI, deployment, Lighthouse, screenshots, video, and final submission are pending.
- Exact assignment deadline date still needs the PDF release date.

## Git state before the Day 3 checkpoint

- Latest pushed commit before this checkpoint: `f5f84a852a92ff3af75f5ae3b994f22eecedbd32`, dated 2026-12-23, `docs: record Day 2 learning and challenges`.
- `main` tracks the supplied `origin` repository. Day 3 calculator, dashboard, and documentation updates were pending review/commit at the start of this checkpoint. Verify the new commit and remote synchronization after pushing; do not backdate.

## Exact next task

Manually verify the new dashboard table/editor behavior: add a workload and save, edit its inputs and verify totals, cancel an edit without changing totals, remove a row and verify totals, confirm the last row cannot be removed, reset to the synthetic example, and check the compact table/sidebar at mobile width. Keep the 3 required qualifying customer interviews pending until completed.
