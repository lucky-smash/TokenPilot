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


MVP-6 adds the dynamic `src/app/r/[reportId]/opengraph-image.tsx` route and `generateMetadata` in `src/app/r/[reportId]/page.tsx`. Existing automated snapshot validation verifies public snapshots reject extra private fields. No automated image rendering or social-crawler integration test is present. The later local integration verification below supersedes the earlier setup-pending state for URL creation and Supabase reload; image metadata and share-button behavior remain unverified.

After MVP-6 implementation on 2026-12-27: `npm test` passed 31 tests (0 failed), `npm run lint` passed, `npm run typecheck` passed, and `npm run build` passed. The build included dynamic `/r/[reportId]` and `/r/[reportId]/opengraph-image` routes. Existing snapshot tests reject private fields; no automated image-rendering or social-crawler integration test is present. Live local URL creation and Supabase lookup were subsequently verified as described below. Metadata rendering and share-button behavior remain unverified.

## MVP-5/6 local integration verification — 2026-12-27

The following results were manually performed and reported by Lakshit during local development. They verify this configured local Supabase project and the observed UI flow; they do not prove production deployment, concurrent behavior under load, or email delivery.

| Scenario | Result | Evidence / limit |
|---|---|---|
| Submit report after configuring Supabase and report origin | Passed: app generated a UUID public report URL and opened the saved report. | Browser screenshot was shared in the session; no repository screenshot path was supplied. |
| Refresh generated report URL | Passed: the same saved report loaded after refresh. | Owner-reported manual check; this confirms the report snapshot was retrievable after the initial response. |
| Shared report rate limiting | Passed: after repeated submissions, the app displayed “Too many report requests from this address. Try again later.” | Owner-shared browser result; no concurrency/load test. |
| Resend email delivery | Blocked / not verified. | The owner has no verified sending domain. No email delivery is claimed. |

The first report submissions exposed configuration errors (a placeholder Supabase URL and then a missing `REPORT_BASE_URL`). Those requests were made before the successful report save and consumed rate-limit attempts. The later successful report and refresh establish the local persistence path; the subsequent limit response is expected control behavior.

## MVP-5/6 remaining manual verification

- Submit a report and verify it is saved only after successful Supabase persistence; check the returned UUID URL. **Passed locally per owner report.**
- Open the public URL and verify it shows model, volume, and estimate fields while exposing no lead details. **Report opened and reloaded; social metadata/privacy inspection remains pending.**
- Open an invalid UUID and a valid-shaped unknown UUID; verify both produce a not-found state.
- Inspect page source or social preview metadata for canonical URL, Open Graph title/description/image, and Twitter/X `summary_large_image` tags. Confirm the image shows the saved estimated annual savings.
- Use Copy link, Share on X, and Share on LinkedIn; verify each uses the current report URL.
- Submit with Resend unavailable or rejected; confirm the UI says email was not accepted while the saved report link remains usable. **Delivery is blocked by missing verified domain; specific fallback wording not separately recorded.**
- Verify rate limiting and the daily reservation against configured Supabase, including concurrent requests; local unit tests do not prove the SQL RPC behavior. **Report limit was observed; Gemini daily-cap concurrency remains unverified.**

After updating Supabase REST authentication for current Secret API keys on 2026-12-27: `npm test` passed 31 tests (0 failed), `npm run lint` passed, `npm run typecheck` passed, and `npm run build` passed, including `/api/reports`, `/r/[reportId]`, and `/r/[reportId]/opengraph-image`. No live Supabase request was made because replacement credentials have not been configured.

After local Supabase configuration and submission-readiness documentation updates on 2026-12-27: `npm test` passed **31 tests, 0 failed**; `npm run lint` passed; `npm run typecheck` passed; and `npm run build` passed. The build included the static landing/dashboard and dynamic report, API, and Open Graph image routes. Node emitted the existing `MODULE_TYPELESS_PACKAGE_JSON` warnings in the test runner. These local checks do not run GitHub Actions or verify Vercel deployment, social-crawler previews, Gemini's daily cap under concurrency, or Resend delivery.

## Submission checkpoint — 2026-12-28

Production was checked over HTTPS at `https://token-pilot-ydw7.vercel.app` using a fresh browser session. `/` returned HTTP 200 and `/app` returned HTTP 200. A malformed report UUID returned HTTP 404. A previously saved report path returned HTTP 200 but rendered the explicit “REPORT STORAGE NOT CONFIGURED” / “This report is temporarily unavailable” state; its Open Graph image route returned HTTP 404. This is a production configuration failure, not evidence that production report persistence works. The report ID is omitted here.

The production landing page and calculator screenshots were captured from the public production URL on 2026-12-28 and visually inspected. See [production-landing-2026-12-28.png](docs/screenshots/manual-testing/production-landing-2026-12-28.png) and [production-calculator-2026-12-28.png](docs/screenshots/manual-testing/production-calculator-2026-12-28.png). Together with [batch-100-percent.png](docs/screenshots/manual-testing/batch-100-percent.png), the repository now contains three screenshots. No demo video has been recorded.

Lighthouse 12.8.2 ran against the production `/app` route in mobile emulation on 2026-12-28. Scores: Performance **94**, Accessibility **96**, Best Practices **96**, SEO **100**. This is one observed run and scores can vary; the report-route Supabase configuration issue remains separate.

GitHub Actions CI run `52168568756` passed for commit `f4a8a6a4e1ea73993c49ff2e8fe79725bca53781`.

Resend was not called. Its onboarding sender may support a restricted self-test to the account owner's address after the exposed API key is rotated; sending to arbitrary recipients still requires a verified domain. No email delivery is claimed.

After the submission documentation updates, ran `npm test`: **31 passed, 0 failed**; `npm run lint`: passed; `npm run typecheck`: passed; `npm run build`: passed. Node printed existing `MODULE_TYPELESS_PACKAGE_JSON` warnings during tests. GitHub Actions then passed for the resulting commit as recorded above.

After adding the 2026-12-28 report-service diagnosis, reran `npm test`: **31 passed, 0 failed**; `npm run lint`: passed; `npm run typecheck`: passed; `npm run build`: passed. `git diff --check` passed. The Node TypeScript-stripping module-type warning remains non-failing.

After the synthetic local report integration check and final documentation changes, the same four commands were run again: `npm test` **31 passed, 0 failed**, lint passed, typecheck passed, production build passed. The test runner emitted its existing `MODULE_TYPELESS_PACKAGE_JSON` warning. `git diff --check` passed.

### Post-submission production verification — 2026-12-28

This owner-reported production success supersedes the earlier dated production failure observations in this file. Those entries remain as debugging history and should not be read as current status.

The owner manually reports that after replacing the Supabase secret key in local and Vercel Production: report submission and persistence succeeded; the public report opened in Chrome Incognito without authentication; Resend delivered the actual email to the registered account's Gmail inbox; and opening the report link in that email loaded the saved report. The displayed values matched the dashboard: $100.00 current monthly, $10.70 provider-optimized monthly, $8.56 fictional Meterline scenario, and $1,097.28 estimated annual savings. This is owner-reported browser verification, not an automated end-to-end test.

Automated HTTP inspection of the deployed public report returned HTTP 200 and found the TokenPilot brand, Copy Link/X/LinkedIn controls, canonical/Open Graph/Twitter large-image metadata, and no email-address match in the HTML. The Open Graph image endpoint returned HTTP 200 with `image/png` and a PNG signature. Existing source tests validate that public report snapshots exclude lead details. The actual clipboard action and third-party social crawler rendering were not automated.

Email sender limitation: the actual delivery used Resend's `onboarding@resend.dev` sender and was received at the registered account email. Resend restricts this sender to that account address until a custom domain is verified; delivery to arbitrary recipients remains unavailable. No paid service or domain was enabled.

### Report endpoint diagnostic — 2026-12-28

At investigation time, no local server was listening on `127.0.0.1:3000`; an HTTP request failed to connect. After starting Next.js, a deliberately invalid `POST /api/reports` returned HTTP 400 JSON validation feedback. Server logs showed the API compiled and handled the request. Because the shared-rate-limit RPC runs before input validation, this also verified the configured local Supabase connection and that RPC. The request did not create a report or call Resend. Local report persistence and public link behavior were then verified by the synthetic integration check below. Production root and `/app` returned HTTP 200; the saved-report path continued to render “REPORT STORAGE NOT CONFIGURED,” and the Open Graph image route returned HTTP 404. Production report and share-preview verification remain blocked until its Supabase environment/RPC configuration works and a safe production save is completed.

### Synthetic report integration check — 2026-12-28

With the local development server running, submitted one synthetic workload and reserved `.invalid` test address. The API returned HTTP 202 with `persisted: true` and `emailAccepted: false`; `RESEND_FROM_EMAIL` was unset, so the route did not call Resend. A follow-up GET to the returned public URL returned HTTP 200 and rendered the report. The saved snapshot was read back through the report page, confirming `create_report_with_lead`, the report table, and public lookup work in the configured local Supabase project. The public HTML omitted the synthetic email, company marker, and role marker. The HTML contained the Copy link button and X/LinkedIn sharing links, canonical URL, Twitter large-image card, and OG image reference. The Open Graph image endpoint returned HTTP 200 with `image/png` content and a PNG signature. The browser clipboard action itself was not clicked in a real browser. One synthetic report/lead row remains in the local Supabase database; its recipient uses the reserved `.invalid` domain and no real person data was entered.

Production diagnostic on the same date: a deliberately invalid, non-writing `POST /api/reports` returned HTTP 503 `shared_limits_unavailable` (no Resend call). The existing saved-report page rendered “REPORT STORAGE NOT CONFIGURED.” This confirms production is not successfully running the report service with the expected server configuration. Check that the Production environment variables target the same Supabase project where the migration is applied; if the RPC migration is absent there, apply `supabase/migrations/202612270001_mvp5_reports_and_limits.sql`, then redeploy. No production report was created during this diagnostic.

GitHub Actions run `52253716534` passed for commit `0d0510c2f7d334f4492fa4210da89114c3743f5b`. GitHub's Vercel status contexts for that commit both reported “Deployment has completed.” The public app still showed the storage configuration error afterward, so deployment completion is not report-functionality verification.
