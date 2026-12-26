# Project Status — Read This First Next Session

**Last updated:** 2026-12-26
**Current development day:** Day 5 — 2026-12-26 (hours/reflection not finalized)
**Next development day:** Day 6 — 2026-12-27
**Assignment deadline:** release date + 6 days at 11:59 PM IST. The PDF omits the release date; verify it from the original assignment communication.

## Current progress

Day 4 closed at 0.75 actual hours and consisted primarily of customer discovery, dashboard manual verification, and review of the proposed pricing/optimization direction. No new product functionality was implemented. Day 5 implemented the sourced model catalogue, local workload form state, deterministic optimization calculation, dashboard result summaries, and 11 automated engine/persistence tests. Day 5 hours and personal reflection have not been provided and remain unrecorded.

The public landing page is at `/`, and the application dashboard is at `/app`. The dashboard retains its layout and now includes model, task, quality, volume, prefix-cache, batch, and route-share fields; localStorage persistence; model alternatives; savings by lever; and provider/Meterline scenario totals. On Day 5, lint, typecheck, all 11 automated tests, and the production build passed. On Dec 25, Lakshit reported that the prior dashboard checklist passed. Day 5 browser checks of new optimization fields and persistence are still pending.

The single-workload cost formula and browser calculations were manually reviewed; pre-dashboard multi-workload add/edit/remove/aggregate/reset behavior was also manually checked. These checks do not verify the current dashboard editor.

## Customer discovery — 2026-12-25 update

Three former SolutionBowl colleagues were contacted; all three have responded. Lakshit personally held one genuine 10-minute technical discussion with the CTO, who agreed to answer WhatsApp questions; detailed written answers are pending. Lakshit recalls a comment about model choice depending on project requirements and an intermediate model, but does not recall the mechanism. This recollection is not a confirmed finding or quote. The COO requested and received five business-oriented questions. The former AI engineering colleague received five concise developer-oriented questions after saying he was busy. Their answers are pending. Current count: **3 contacted, 3 responses, 1 discussion, 0/3 fully documented qualifying interviews**. See the anonymous tracker in `CUSTOMER_CONVERSATIONS.md`; private screenshots remain outside the repository.

Lakshit estimates that SolutionBowl has operated for about 10 years and has 60–70 technical staff. This is his unverified estimate, not an independently confirmed company fact.

## Exact next task

Manually verify that workload edits survive reload and check representative cache/batch/routing scenarios in `/app`; then review the output, explain the cost engine, and complete the remaining submission requirements before the deadline. The Day 5 checkpoint is local; no push is authorized.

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
- `src/data/pricing.ts`: 19 current priced entries for six providers, task score vectors, cache/batch fields, and source/date metadata. DeepSeek has two verified distinct direct API model IDs; its third tier is explicitly unsupported.
- `src/lib/optimization.ts`: deterministic current/annual cost, quality-qualified alternatives, disjoint route/downgrade cohorts, separate cache/batch cohorts, and a final fictional Meterline 20% estimate. Cache write/refresh and Google explicit cache storage fees are excluded because retention/write frequency inputs are absent.
- `src/lib/workload.ts`: typed workload shape and defensive localStorage parsing. Workloads persist in this browser only; there is no account or backend.
- `src/app/workload-calculator.tsx`: AI-assisted form editor and result display. New Day 5 fields, optimization output, localStorage reload flow, and mobile behavior have not yet been manually checked by Lakshit.
- `MODEL_TIERS.md` documents provider-backed placements and where engineering judgment was used. Scores are planning tiers, not benchmark results.
- `src/app/page.tsx`, `src/app/app/page.tsx`, and `src/app/globals.css`: AI-assisted public landing page/dashboard shell/responsive styles. Routes responded with HTTP 200 on Dec 24; Lakshit reports that the mobile layout passed manual review on Dec 25.
- AI intake, AI-output schema, LLM endpoint, rate limit, report storage/sharing, lead capture, chart, and deployment are not implemented. Local workload persistence and deterministic cost/persistence tests are implemented.
- No implementation was interrupted midway. The current incomplete work is verification and understanding of the redesigned dashboard editor.

## Assignment requirements snapshot

- MVP-1: partial — 19 models across six providers, required input fields, multi-workload forms, and local persistence are implemented. DeepSeek has only two sourced direct models; new browser behavior remains unverified.
- MVP-2: not implemented — no LLM intake, validation, fallback, or product prompt.
- MVP-3: partial — optimization engine is implemented and all automated checks pass; unsupported batch/cache details and heuristic tiers are documented. New browser behavior still needs owner verification.
- MVP-4: partial — dashboard summaries, alternatives, and per-lever savings exist; chart, threshold messaging, signup, and lead capture remain.
- MVP-5–6: not implemented.
- Customer interviews: 0/3 fully documented qualifying interviews. One 10-minute discussion happened; written answers are pending.
- The deterministic engine has 11 passing tests. AI-output validation tests, CI, deployment, Lighthouse, final evidence, GTM, unit economics, remaining submission content, and final submission remain pending.
- Before the Day 5 checkpoint, Git commits span Dec 22–25 (four distinct days). A meaningful local commit on Dec 26 is needed for five days. No Day 5 push is authorized. The exact assignment release/deadline date remains unverified in the supplied PDF.

## Git handover

The Day 4 documentation checkpoint `804b8db` (`docs: record day 4 customer discovery and project checkpoint`) was pushed to `origin/main` on 2026-12-25. It records customer discovery, dashboard manual verification, and no new product functionality. A follow-up documentation commit records Lakshit's Day 4 reflection. Four distinct commit days are recorded through Dec 25; one more is needed for the assignment's five-day requirement. No product implementation was performed on Day 4.
