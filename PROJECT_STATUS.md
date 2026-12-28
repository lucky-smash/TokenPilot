# Project Status — Read This First Next Session

**Last updated:** 2026-12-28
**Current development day:** Day 6 — 2026-12-27 (6 owner-confirmed hours; personal reflection pending)
**Next development day:** Post-submission follow-up (personal reflection pending owner input)
**Assignment deadline:** 2026-12-27, as given by the owner; owner reports the form was submitted.

## Current progress

Day 4 closed at 0.75 owner-reported hours and consisted primarily of customer discovery, dashboard manual verification, and review of the proposed pricing/optimization direction. Day 5 implemented the sourced model catalogue, local workload form state, deterministic optimization calculation, dashboard result summaries, and 11 automated engine/persistence tests. Lakshit reported 3 Day 5 hours and supplied his reflection, recorded in `BUILD_LOG.md`. Lakshit has now confirmed 6 Day 6 hours; the six-day cumulative reported time is 16.25 hours. Day 6 personal reflection remains pending.

Day 6 ended on 2026-12-27 with 6 owner-confirmed hours; the six-day cumulative total remains 16.25, and the personal reflection remains pending. Post-submission work on 2026-12-28 is recorded separately in `POST_SUBMISSION_LOG.md` and is not added to Day 6. The owner reports manually verifying production report submission, anonymous public access in Chrome Incognito, real email delivery to the registered Resend account Gmail, and opening the saved report from the email. Values matched the dashboard ($100.00 current, $10.70 provider optimized, $8.56 fictional Meterline, $1,097.28 estimated annual savings). The owner reports that replacing the Supabase secret key in local and Vercel Production resolved the earlier configuration failure. Automated production HTML checks found the brand, share controls and social tags; the dynamic OG image route returned a PNG. Clipboard behavior was not browser-automated. The onboarding sender remains restricted to the registered account email. Historical failure details remain in `DEBUGGING_LOG.md` and are explicitly superseded by this follow-up.

The public landing page is at `/`, and the application dashboard is at `/app`. The dashboard retains its layout and includes model, task, quality, volume, prefix-cache, batch, and route-share fields; localStorage persistence; model alternatives; savings by lever; and provider/Meterline scenario totals. Day 5 manual results are documented in `TESTS.md`; they verify observed app behavior, not external price accuracy or model quality. On Day 6 Lakshit reported passing browser results for unrelated, relevant-but-incomplete, and ambiguous AI-intake descriptions. The positive detailed extraction/edit/save flow and other checks remain pending.

One relevant screenshot for the 100% batch case was found in Desktop and copied/cropped to `docs/screenshots/manual-testing/batch-100-percent.png`. Two authentic public production screenshots were captured and visually inspected on 2026-12-28. The repository now has three screenshots; the demo video still requires owner recording.

The single-workload formula, pre-dashboard multi-workload behavior, and Day 5 dashboard workload/optimization behavior have now been manually checked. The latest Day 5 result details and screenshot availability are recorded in `TESTS.md`.

## Customer discovery — 2026-12-25 update

Three former SolutionBowl colleagues were contacted; all three have responded. Lakshit personally held one genuine 10-minute technical discussion with the CTO, who agreed to answer WhatsApp questions; detailed written answers are pending. Lakshit recalls a comment about model choice depending on project requirements and an intermediate model, but does not recall the mechanism. This recollection is not a confirmed finding or quote. The COO requested and received five business-oriented questions. The former AI engineering colleague received five concise developer-oriented questions after saying he was busy. Their answers are pending. Current count: **3 contacted, 3 responses, 1 discussion, 0/3 fully documented qualifying interviews**. See the anonymous tracker in `CUSTOMER_CONVERSATIONS.md`; private screenshots remain outside the repository.

Lakshit estimates that SolutionBowl has operated for about 10 years and has 60–70 technical staff. This is his unverified estimate, not an independently confirmed company fact.

## Exact next task

Submission follow-up: run and record the full local test/lint/typecheck/build suite, review the documentation diff for accuracy and secrets, then commit and push the Dec 28 verified results. The logo alignment fix is already in `bbce2a5` on `main`. Production report submission and owner-address email delivery are now owner-verified. No arbitrary-recipient email is available through the Resend onboarding sender without a verified domain. Do not change credentials: the owner deferred broader credential rotation; the remaining exposure risk is unresolved. Keep Gemini billing disabled. Jattin Kumar's exact LinkedIn profile remains pending owner URL. Customer evidence, personal retrospective answers, and demo video remain owner tasks; no interviews, quotes, spend, or reflection have been invented.

Historical debugging incidents and evidence limits are documented in `DEBUGGING_LOG.md`. It distinguishes application type errors and test expectation mistakes from setup/network permission issues, and records where original command transcripts were not retained.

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
- `src/lib/intake.ts`: AI response schema validation, strict field allowlist, 4,000-character input limit, and Gemini model/schema constants. Counts and percentages are bounded before they can enter the workload editor.
- `src/app/api/workload-intake/route.ts`: server-only Gemini call, 12-second timeout, missing-key/provider/invalid-response fallbacks. It never calls the cost engine.
- `src/app/intake-panel.tsx`: optional text input, privacy warning, field-level inferred markers, blank unknowns, user review/confirmation, and manual-input fallback. The accepted workload flows into the existing dashboard/localStorage.
- The intake route, response validator, prompt, and review UI were AI-implemented in this session. Lakshit independently inspected and explained the nullable-field validation bug, then manually reported the unrelated, relevant-but-incomplete, and ambiguous regression scenarios passing. The positive detailed review/edit/save flow and other fallback checks remain pending.
- `src/app/workload-calculator.tsx`: AI-assisted form editor and result display. Lakshit reported passing Day 5 checks for cost scenarios, persistence, negative-input validation, and reset. The saved screenshot covers the 100% batch case. Mobile behavior for the new editor is not included in the latest Day 5 manual results.
- `MODEL_TIERS.md` documents provider-backed placements and where engineering judgment was used. Scores are planning tiers, not benchmark results.
- `src/app/page.tsx`, `src/app/app/page.tsx`, and `src/app/globals.css`: AI-assisted public landing page/dashboard shell/responsive styles. Routes responded with HTTP 200 on Dec 24; Lakshit reports that the mobile layout passed manual review on Dec 25.
- MVP-4 includes an aggregated monthly savings contribution chart, deterministic per-workload recommendation/reason, top-three alternatives with price/tier/trade-off, the >$1,000 Meterline scenario callout, and a price-alert CTA connected to the lead form.
- MVP-5 source includes validation, server-only Supabase REST access using the Secret API key in `apikey`, an atomic report/lead RPC, HMAC-hashed per-IP counters, a worst-case daily Gemini budget reservation, sanitized report links, and Resend handling. The owner reports production report submission, persistence, actual delivery to the registered Gmail address, and opening the email link passed on 2026-12-28. Daily Gemini-cap concurrency remains unverified. Arbitrary-recipient Resend delivery requires a verified domain.
- MVP-6 source includes a dynamic Open Graph image with estimated annual savings, canonical/Open Graph/Twitter large-image metadata, copy-link/X/LinkedIn controls, and graceful invalid/missing report handling. Owner manually verified the public production report in Chrome Incognito and the email link. Automated production HTML checks found the share controls and metadata, and the OG route returned a PNG. The actual clipboard click and social network crawler previews were not separately tested. Price-alert interest can be stored after consent, but automated price monitoring is not implemented.
- No implementation was interrupted midway. The new editor's reported functional checks passed; its behavior still warrants Lakshit's code walkthrough and the submitted screenshot coverage is incomplete.

## Assignment requirements snapshot

- MVP-1: partial — 19 models across six providers, required input fields, multi-workload forms, and local persistence are implemented and the reported manual workload scenarios passed. DeepSeek has only two sourced direct models; its third tier is unavailable.
- MVP-2: structured extraction, validation, review/edit flow, privacy warning, manual fallback, timeout/missing-key/provider-quota handling, and the 4,000-character input choice are implemented. Automated tests and three owner-reported regression scenarios pass. Full positive edit/save and additional fallback browser checks remain pending. Shared Supabase controls are configured; report rate limiting was observed, while Gemini daily-cap concurrency remains unverified. The configured Gemini key's no-billing project status is not verified.
- MVP-3: partial — optimization engine is implemented, all automated checks pass, and Lakshit manually checked the reported baseline, routing, caching, batch, request scaling, and zero-request scenarios. Unsupported batch/cache details and heuristic tiers remain documented; these checks do not validate external price accuracy or model quality.
- MVP-4: implemented in source. The low-savings offer now opens a lead form and records price-alert interest after consent; owner browser verification remains pending.
- MVP-5: owner reports production report creation/persistence and actual email delivery to the registered account Gmail passed on 2026-12-28. Resend's onboarding sender is restricted to that address until a custom domain is verified. Shared limits are five requests/minute for intake and five/hour for report submissions per HMAC-hashed IP. The UTC daily LLM cap reserves $0.50 per attempt under $5/day; concurrent live behavior is unverified.
- MVP-6: owner reports public production report access in Chrome Incognito and email-link navigation passed. Automated HTML checks found Copy Link/X/LinkedIn controls, canonical/Open Graph/Twitter metadata; the image route returned a valid PNG. Clipboard action and third-party social crawler rendering are not independently verified.
- Customer interviews: 0/3 fully documented qualifying interviews. One 10-minute discussion happened; written answers are pending.
- `README.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `METRICS.md`, and `LANDING_COPY.md` have honest content; projections and targets are labeled assumptions. Remaining assignment blockers include three qualifying documented customer conversations, owner-authored RETRO answers/self-ratings, demo video, and DeepSeek's third verified direct model. Production report generation is owner-verified. The public URL is present and the recorded Lighthouse thresholds passed.
- `.github/workflows/ci.yml` runs lint, typecheck, tests, and build on pushes and pull requests targeting `main`; GitHub Actions run `52168568756` passed on `f4a8a6a4e1ea73993c49ff2e8fe79725bca53781`.
- Local Git history preserves commits across Dec 22–27. `.env.local` is ignored and not tracked. Credential-shaped provider values were removed from `.env.example`. The owner deferred broader credential rotation; previously exposed credentials remain an unresolved security risk. The logo fix is pushed as `bbce2a5`; Dec 28 post-submission verification docs are pending this turn's commit/push.

## Git handover

Latest remote before this documentation update: `bbce2a5` on `main`. This task's documentation changes are not yet committed. `.env.local` remains ignored; stage only intended Markdown files and review the staged diff for secrets before pushing.
