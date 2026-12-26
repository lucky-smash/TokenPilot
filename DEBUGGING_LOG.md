# Debugging Log

This log records incidents visible in the repository history or active session output. It separates application defects from test mistakes and environment/tooling failures. When an original terminal transcript is unavailable, the missing message is called out rather than reconstructed. “Assistant” means Codex; it does not imply that Lakshit independently investigated or verified the fix.

## Confirmed historical incidents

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

## Warnings that are not confirmed bugs

- On the final test run, Node emitted `MODULE_TYPELESS_PACKAGE_JSON` while using `--experimental-strip-types`, saying it reparsed TypeScript as ES modules. All 11 tests passed. This is a test-runtime/performance warning, not evidence of wrong cost results. No package-wide module-mode change was made because that could affect Next.js configuration/runtime behavior.
- The toolchain's experimental TypeScript stripping is explicitly enabled in `package.json`'s `test` script. No test dependency was added.

## Incorrect assumptions caught during development

- The two Day 5 test assumptions above were wrong: cache savings were not a fixed amount independent of model selection, and a DeepSeek baseline did not imply all optimized traffic stayed on DeepSeek.
- The model-tier scores are heuristic planning filters, not benchmark-derived quality facts. `MODEL_TIERS.md` records this limitation; do not present them as measured rankings.
- The default 80% route split and the 20% Meterline discount are scenario assumptions, not observed traffic or a real provider offer.
- An early Day 1 calculator was generated before Lakshit had reviewed the cost concepts. Lakshit stopped that flow and requested a walkthrough before more feature work. This was a process mistake by the assistant, not an owner implementation failure.

## Mentoring and response practice

For future meaningful defects, keep the failing command and full relevant error, reproduce it, identify the smallest relevant function, and explain likely causes before changing code when the investigation can benefit Lakshit's understanding. Give him one manageable diagnostic step and distinguish his observations from assistant changes. For routine lint/type issues and minor fixes, resolve them directly and explain the change briefly. After a fix, record the exact verification command/result. Keep hypothetical examples clearly labelled and out of the historical incident list.
