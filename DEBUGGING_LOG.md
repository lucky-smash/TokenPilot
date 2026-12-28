# Debugging Log

This log records incidents visible in the repository history or active session output. It separates application defects from test mistakes and environment/tooling failures. When an original terminal transcript is unavailable, the missing message is called out rather than reconstructed. “Assistant” means Codex; it does not imply that Lakshit independently investigated or verified the fix.

## Confirmed historical incidents

### 2026-12-27 — Credential-shaped values appeared in an environment example

- **Kind:** AI-assisted secret-handling incident; not an application bug.
- **Symptom:** During a documentation read, the assistant printed the current `.env.example` contents, which included values shaped like a Supabase Secret API key and a Resend API key instead of empty placeholders. The values are intentionally not repeated here.
- **Root cause:** The assistant used an unrestricted `cat .env.example` while checking configuration. The working copy of this tracked example had been populated with provider-key values.
- **Immediate fix:** The assistant replaced both values with empty strings and removed the project URL placeholder from the example. `.env.local` remains Git-ignored. A scan of current tracked files and all local Git history found no Supabase Secret or Resend key patterns, so no such values were committed. Key rotation is still required before deployment because the values appeared in session output.
- **Files:** `.env.example`; no provider key values are recorded in this log.
- **Verification:** `git status` showed `.env.example` as an uncommitted modification before cleanup; it now has blank credential values. `git check-ignore -v .env.local` confirmed it is ignored. Current tracked files and all local commit trees were scanned without printing values; no matching key patterns were found. No claim is made that exposed keys were rotated.
- **Owner participation:** The assistant caused the exposure by printing the file. The owner should revoke/rotate the affected provider keys and update ignored `.env.local` before deployment. This is not a user debugging mistake.
- **Beginner explanation:** An “example” environment file is usually committed, so it must contain blank values or harmless placeholders. A real API key in it can be copied into Git or exposed in logs. The file is now scrubbed, but any key already shown must still be replaced at its provider.

### 2026-12-27 — Unrelated text was accepted as an AI workload

- **Kind:** Confirmed AI-intake product bug, reported during Day 6 manual testing by Lakshit.
- **Initial symptom:** Lakshit submitted, “I like playing video games and watching movies on weekends.” Gemini returned a workload named “Weekend activities,” and the UI displayed its review form. No provider response body or browser screenshot was recorded in the repository.
- **Root cause:** The prompt in `src/app/api/workload-intake/route.ts` asked Gemini to extract facts but did not require it to classify whether the description was an LLM/API workload. The original response schema in `src/lib/intake.ts` required at least one workload, and `parseGeminiWorkloads` checked only response shape and field value types. Since workload fields were intentionally nullable, an invented name with all other fields null passed validation.
- **Investigation / approaches:** Lakshit inspected `intake.ts` and `tests/intake.test.mts`, identified that `row()` supplied all nine fields as null and nullable validators accepted them, and explained why structural validation passed. There was no earlier fix attempt; Lakshit later manually tested the fix in the browser as recorded below.
- **Fix:** Codex changed the response contract to classify input as `workload`, `unrelated`, or `unclear`, added a verbatim evidence excerpt, allowed an empty array in the schema, and made `parseGeminiIntake` check exact top-level keys, evidence substring/length, and classification/array consistency. The prompt explicitly permits incomplete but relevant workloads, while the existing UI now gives separate unrelated/unclear messages with manual input available.
- **Files / relevant code:** `src/app/api/workload-intake/route.ts` (`EXTRACTION_INSTRUCTION`, `POST`); `src/lib/intake.ts` (`GEMINI_RESPONSE_SCHEMA`, `parseGeminiIntake`, `isExtractedWorkload`); `src/app/intake-panel.tsx` (`extract`); `tests/intake.test.mts`.
- **Verification:** `npm test` passed all 24 tests; `npm run lint`, `npm run typecheck`, and `npm run build` passed. Lakshit manually reported these three regression checks as passing: (1) the weekend video-game/movie input was rejected with helpful feedback and no fake workload; (2) “We use OpenAI for customer support automation.” produced a workload name and Chat task, left unknown fields blank, and kept Save disabled; (3) “I use AI sometimes for my work.” requested more context without creating a workload. These manual results were reported by Lakshit; no screenshot paths were supplied. Broader positive edit/save/fallback browser checks remain pending.
- **Owner participation:** Lakshit independently inspected the nullable row/validator behavior, explained the structural-vs-meaningful distinction, and personally ran and reported all three browser regression checks. Codex implemented the approved changes, automated tests, and documentation updates.
- **Beginner explanation:** Before this fix, Gemini could return a correctly shaped form even when the text had nothing to do with an API workload. The app now asks for a category and a short quote from the original text, then checks those fields before deciding whether to show a workload form. Missing numbers stay blank when the category really is a workload.

### 2026-12-27 — Intake prompt referenced a catalogue that was not sent

- **Kind:** AI-assisted implementation review correction, caught before live API testing.
- **Initial symptom:** The system instruction told Gemini to choose a model ID from the supplied catalogue, but the request body initially sent no catalogue IDs. No runtime error or bad extraction was observed because no API key was configured.
- **Root cause:** The assistant wrote a prompt reference without wiring the model catalogue into the request context. The code-side allowlist would reject unknown results, but Gemini had no authoritative list to match against.
- **Approach/fix:** During source review, the assistant compared prompt language with the actual request body, imported `MODEL_PRICING`, and added the current canonical ID allowlist to the system instruction. The full list is recorded in `PROMPTS.md`.
- **Files / relevant code:** `src/app/api/workload-intake/route.ts`, `MODEL_PRICING` and `EXTRACTION_INSTRUCTION`; `src/lib/intake.ts` still independently validates each ID.
- **Verification:** `npm run typecheck`, `npm test` (20 passing), lint, and production build passed after the correction. A live model behavior check remains pending because no free-tier API key is configured.
- **Owner participation:** Codex found and corrected the prompt/context mismatch. No independent investigation by Lakshit is recorded.
- **Beginner explanation:** The prompt said “pick from this list,” but the code had not actually sent the list. The validation could block bad IDs, but the model could not reliably know which IDs were allowed. The request now includes the list, and the validator remains the final gate.

### 2026-12-22 — TypeScript inferred editable prices as literal values

- **Kind:** Application type error.
- **Symptom:** The calculator's editable price state was initialized with numeric literals `1` and `5`. TypeScript inferred those state values too narrowly, so later updates using other numeric prices failed type checking. The exact compiler diagnostic was not retained.
- **Root cause:** `useState(1)` and `useState(5)` did not express that these values were intended to accept any `number`.
- **Attempts:** The historical record confirms a typecheck/build failure, but does not preserve intermediate experiments before the fix.
- **Fix:** The assistant explicitly typed both editable price states as `number`.
- **Files / relevant code:** Day 1 calculator component, then `src/app/workload-calculator.tsx`, price state declarations and update handlers. The original exact line numbers are not preserved in the handover notes.
- **Verification:** The recorded `npm run typecheck` and `npm run build` subsequently passed on 2026-12-23.
- **Owner participation:** Lakshit asked to pause further feature work for a code/concept walkthrough. The available record does not say he independently diagnosed this TypeScript issue.
- **Beginner explanation:** TypeScript treated `1` as “this value must stay exactly 1,” instead of “this is a number that can change.” Writing `useState<number>(1)` tells it the broader type.

### 2026-12-22 — Node/ESLint engine warning during setup

- **Kind:** Toolchain compatibility warning, not a confirmed application failure.
- **Symptom:** The project notes and `AGENTS.md` record a Node/ESLint engine warning. The exact warning text, versions, and command output were not retained.
- **Root cause / attempts / fix:** The available history does not preserve enough evidence to identify the exact version mismatch or the steps taken. Do not infer one from the current package versions.
- **Files:** `package.json`, lockfile, and the local Node runtime were involved in setup, but the incident's exact file-level cause is unknown.
- **Verification:** Later lint, typecheck, and build commands passed. That verifies the project checks at those later points, but it does not reconstruct or prove how the original warning was resolved.
- **Owner participation:** Lakshit learned/configured the development environment with AI assistance; the record does not attribute the warning investigation to him.

### 2026-12-22 — PostCSS audit override

- **Kind:** Dependency security/audit remediation.
- **Symptom:** The project records a PostCSS audit override and later records `npm audit` reporting zero vulnerabilities. The original advisory text, affected version, and first audit output were not preserved.
- **Root cause / attempts / fix:** A PostCSS dependency override was added; the exact vulnerable dependency path and any attempted alternatives are not available in the surviving history. Current `package.json` pins the override to `postcss` `8.5.23`.
- **Files:** `package.json` and `package-lock.json`.
- **Verification:** The recorded later `npm audit` result was zero vulnerabilities. Do not claim more detail than that result supports.
- **Owner participation:** The remediation is recorded as AI-assisted setup work; independent owner investigation is not documented.

### 2026-12-22 — Git author email blocked the initial push

- **Kind:** Git configuration/setup blocker.
- **Symptom:** The Day 1 log says Git author email configuration blocked the first push. The exact Git error is not retained.
- **Root cause:** A usable Git author email was not configured for the initial commit/push workflow.
- **Attempts / fix:** The record says the initial push later succeeded using the owner's supplied Git author identity. Intermediate commands are not preserved.
- **Files:** Git author configuration and repository history; no application source file.
- **Verification:** The initial project commit was pushed, and the repository later contains subsequent commits. This does not establish who independently diagnosed the Git configuration issue.
- **Owner participation:** Lakshit supplied the Git author identity; the log records that he learned Git author configuration. Do not describe this as an independently investigated engineering bug.

### 2026-12-26 — Two first-run optimization test failures were incorrect expectations

- **Kind:** Test expectation errors, not confirmed cost-engine defects.
- **Initial symptoms:** The first `npm test` run had 7 passing tests and 2 failing tests. One expected an exact cache-savings amount of `$23.75`, while the engine returned `$2.40`. Another expected a DeepSeek workload to receive no batch savings, but the optimizer found another suitable model whose documented batch discount applied.
- **Root cause:** Both tests reasoned only from the original model's rates. The engine first allocates traffic to suitable alternative-model cohorts, then calculates cache/batch savings for those selected cohorts. The test fixtures did not account for that behavior.
- **Attempts before fix:** The initial assertions compared the result to fixed values/unsupported behavior on the current provider. The test output exposed that the model-selection step changed which provider rates were used.
- **Fix:** The cache test was changed to assert that a repeated-prefix share produces savings and a zero share produces none. The batch test now verifies that DeepSeek's catalogue entry has `batchDiscount: null` and that the current-model warning appears; it allows a different selected cohort to have a documented batch discount.
- **Files / functions:** `tests/optimization.test.mts`; `calculateWorkloadOptimization`, `cohortCachingSavings`, and `cohortBatchSavings` in `src/lib/optimization.ts`.
- **Verification:** The final `npm test` run passed all 11 tests, including the savings-ledger identity proving the reported model/routing/cache/batch savings equal the provider-cost decrease.
- **Owner participation:** The assistant authored and corrected these tests. No owner investigation of these two failures is recorded. They should not be described as bugs Lakshit personally found.
- **Beginner explanation:** A workload can start on DeepSeek but be routed to a different provider in the estimate. To test “DeepSeek has no batch discount,” inspect DeepSeek's catalogue data. To test the final bill, account for every model the optimizer may choose.

### 2026-12-26 — Git index write denied by the sandbox

- **Kind:** Environment permission failure, not a repository corruption or Git logic bug.
- **Initial symptom/error:** `git add ...` returned `fatal: Unable to create '.git/index.lock': Operation not permitted`.
- **Root cause:** The session's filesystem permission profile allowed reading `.git` but blocked writes to its index until an elevated repository-write operation was reviewed.
- **Attempts:** The ordinary `git add` was attempted first and failed. No index file was manually removed and no repository state was reset.
- **Fix:** The assistant requested the allowed elevated operation; staging then succeeded, followed by the local commit `cc6fe9c`.
- **Files:** `.git/index` (repository metadata only).
- **Verification:** Commit `cc6fe9c` exists on local `main`; the working tree was clean afterward and `main` was one commit ahead of `origin/main`.
- **Owner participation:** The user had explicitly authorized a local checkpoint commit. The sandbox failure and escalation were handled by the assistant.

### 2026-12-26 — Local dev server could not bind to `0.0.0.0:3000`

- **Kind:** Environment/network permission failure, not an app startup defect.
- **Initial symptom/error:** `npm run dev` printed `listen EPERM: operation not permitted 0.0.0.0:3000` and exited.
- **Root cause:** The restricted environment did not permit the default all-interface socket bind.
- **Attempts:** The assistant retried with a localhost-only host and requested network permission. The first elevated permission review timed out; it did not return a safety rejection. One retry was permitted and then started the server.
- **Fix:** `npm run dev -- --hostname 127.0.0.1`.
- **Files / code:** No application file changed; this was a command/runtime binding issue.
- **Verification:** Next.js reported `Local: http://127.0.0.1:3000` and `Ready in 4.1s`.
- **Owner participation:** The user requested that the local server be started; the assistant handled the environment retry.

### 2026-12-28 — Local report form reported that the service could not be reached

- **Kind:** Local runtime/server availability issue; no report API defect has been reproduced.
- **Symptom:** The owner reported the lead form message “The report service could not be reached. Your workload remains saved in this browser.” At investigation time, nothing was listening on `127.0.0.1:3000`; a request to `/api/reports` failed at connection setup.
- **Root cause observed in this workspace:** The local Next.js server was not running. Starting it with the ordinary sandbox command first failed with `listen EPERM`; the approved localhost-only retry started successfully. The route then compiled, and a deliberately invalid `POST /api/reports` reached the API and returned HTTP 400 with its expected JSON validation response. The server log recorded `POST /api/reports 400`; no report was created and no email was sent.
- **What this verifies and does not verify:** The local fetch path, environment loading, and `consume_api_rate_limit` RPC completed. This does not verify the report-write RPC, a new report's persistence, or public share metadata. Those require a safe post-rotation end-to-end save.
- **Follow-up:** The owner deferred credential rotation for now to finish the assignment. With that instruction, one synthetic report was created locally using an `.invalid` recipient. It persisted and reloaded; the public output omitted the synthetic email/company/role markers, share links and metadata rendered, and the OG endpoint returned a valid PNG. The email sender was unset, so no Resend request was made. See the exact checks in `TESTS.md`.
- **Production observation:** The production report page still rendered “REPORT STORAGE NOT CONFIGURED”; root and `/app` returned 200. A non-writing invalid request to production `/api/reports` returned HTTP 503 `shared_limits_unavailable`. In `src/lib/server/supabase.ts`, the report page's specific message means `SUPABASE_URL` is absent/invalid or `SUPABASE_SECRET_KEY` is absent or does not start with the required `sb_secret_` prefix. The rate-limit error can also indicate a missing/invalid `RATE_LIMIT_HMAC_SECRET`, unavailable RPC, or a migration/project mismatch. On the last pushed checkpoint, GitHub reported both Vercel statuses as “Deployment has completed”; production still showed the config error afterward. Confirm Production scope, key format, matching project and migration, then redeploy before production report-write verification. The owner deferred rotation despite the prior exposure; do not treat the current local key as safe for public launch.
- **Files / code:** `src/app/api/reports/route.ts`, `src/lib/server/supabase.ts`, and `src/app/lead-capture.tsx`.
- **Owner participation:** The owner reported the original UI symptom. The assistant reproduced the absent-server condition in this workspace and started the local development server.

### Production report follow-up — 2026-12-28 (supersedes earlier failure status)

- **Owner-reported resolution:** Lakshit replaced the Supabase secret key in local and Vercel Production and reports that production report submission then succeeded. The exact earlier key/configuration failure was not captured in logs, so this record does not claim a more specific diagnosis.
- **Owner-reported verification:** A report was created and persisted in production; the public link opened in Chrome Incognito without authentication; Resend delivered the email to the registered Gmail inbox; and the email link opened the saved report. Dashboard and report values matched: $100.00 current monthly, $10.70 provider-optimized monthly, $8.56 fictional Meterline scenario, and $1,097.28 estimated annual savings.
- **Additional deployed checks:** Automated HTTP inspection found the public page share controls and canonical/Open Graph/Twitter metadata, an OG route returning a valid PNG, and no email-address match in the page HTML. The public snapshot code/test excludes lead details. Clipboard use and social crawler rendering were not independently exercised.
- **Email limitation:** `onboarding@resend.dev` delivered to the registered account email. Sending to arbitrary recipients requires a verified custom domain. No domain or paid service was enabled.
- **Security status:** The owner deferred broader credential rotation. This is still an unresolved security risk; no credentials are included in this record.

## Warnings that are not confirmed bugs

- On the Day 6 test runs, Node emitted `MODULE_TYPELESS_PACKAGE_JSON` while using `--experimental-strip-types`, saying it reparsed TypeScript as ES modules. The earlier suite had 20 passing tests and the post-fix suite has 24 passing tests. This is a test-runtime/performance warning, not evidence of wrong cost results. No package-wide module-mode change was made because that could affect Next.js configuration/runtime behavior.
- The toolchain's experimental TypeScript stripping is explicitly enabled in `package.json`'s `test` script. No test dependency was added.

## Incorrect assumptions caught during development

- On 2026-12-27, Codex initially misread the intake UI's truthiness check and said an inferred zero share would hide its badge. The value is stored as the non-empty string `"0"`, which is truthy in JavaScript, so the badge was already visible. Codex corrected the explanation and removed the false bug entry; the code now uses an explicit empty-string check for clarity. This was an AI review mistake, not an application defect or owner testing incident.
- The two Day 5 test assumptions above were wrong: cache savings were not a fixed amount independent of model selection, and a DeepSeek baseline did not imply all optimized traffic stayed on DeepSeek.
- The model-tier scores are heuristic planning filters, not benchmark-derived quality facts. `MODEL_TIERS.md` records this limitation; do not present them as measured rankings.
- The default 80% route split and the 20% Meterline discount are scenario assumptions, not observed traffic or a real provider offer.
- An early Day 1 calculator was generated before Lakshit had reviewed the cost concepts. Lakshit stopped that flow and requested a walkthrough before more feature work. This was a process mistake by the assistant, not an owner implementation failure.

## Mentoring and response practice

For future meaningful defects, keep the failing command and full relevant error, reproduce it, identify the smallest relevant function, and explain likely causes before changing code when the investigation can benefit Lakshit's understanding. Give him one manageable diagnostic step and distinguish his observations from assistant changes. For routine lint/type issues and minor fixes, resolve them directly and explain the change briefly. After a fix, record the exact verification command/result. Keep hypothetical examples clearly labelled and out of the historical incident list.
