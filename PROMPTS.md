# Prompts and AI Use

## Product intake prompt

Not implemented. There is currently no LLM endpoint or product prompt. When plain-English workload extraction is built, record the exact system/user prompts, JSON schema, validation behavior, rationale, and failed prompt approaches here. The product LLM must only extract structured workload information; cost math and recommendations must stay deterministic.

## Development-assistant use so far

During initial setup (2026-12-22), OpenAI Codex assisted with the work below. These notes describe development-tool use, not a runtime prompt used by TokenPilot.

- The owner instructed Codex to read the complete Credex PDF, inspect the environment/repository, summarize requirements, and create `REQUIREMENTS.md` before major architecture choices.
- After the owner said to continue, Codex generated the initial Next.js scaffold, a minimal homepage, and documentation skeletons. The owner later asked for a next-session handoff and a clearer file layout; Codex updated `PROJECT_STATUS.md`, added a file map, and moved supplemental interview notes to `docs/` while keeping assignment-required files at the root.
- Codex then wrote the first manual calculator implementation before Lakshit had reviewed the cost concepts. Lakshit interrupted implementation and requested a walkthrough before more feature work. The preserved implementation is a one-line calculator; it has passed lint, typecheck, and build, but Lakshit has not yet reviewed or manually tested it. A later typecheck/build error caused by TypeScript inferring price state as literal `1` and `5` was fixed by explicitly typing both states as `number`.
- Codex used actual lint, TypeScript, build, local HTTP, and npm audit output to fix setup issues and record only verified outcomes.
- For the initial push, Codex scanned the staged filenames/content for common secret patterns, then committed and pushed with the owner's supplied Git author identity. No API key or product prompt was created.

No product-intake prompt failures or experiments have occurred yet.

## Day 3 development assistance — 2026-12-24

Lakshit explicitly approved multiple-workload support after the existing calculator formula, TypeScript function, React state, and manual single-workload checks were reviewed together. Codex implemented an array of workload objects with per-row request/token/rate values, reused `calculateWorkloadCost` for each row, and summed the returned token totals and costs for a combined estimate. Lakshit manually checked add, row-specific edits, removal, last-row protection, and reset. He then approved separating the public landing page from `/app`; Codex moved the existing calculator behavior into a responsive dashboard with summary cards and a compact table/editor. Lint, typecheck, production build, and HTTP checks for both routes passed; the new table/editor flow still needs Lakshit's browser verification. No customer information, quotes, usage figures, or interview insights were used as product data.

At Day 3 close, Lakshit said parts of the calculation implementation remain difficult to understand and wants to improve his understanding. Day 4 should begin with manual testing of the restructured dashboard and a practical walkthrough where needed. No TokenPilot runtime intake prompt has been created.

## Day 4 handover update — 2026-12-25

Lakshit reported a genuine 10-minute technical discussion with the CTO at SolutionBowl and technical guidance about selecting models based on project requirements. Discovery questions were shared with three relevant professionals; detailed responses are pending, and zero fully documented qualifying interviews are complete. Lakshit reported that the consolidated dashboard checklist passed and reviewed the proposed pricing catalogue/optimization engine direction. No product functionality or runtime intake prompt was implemented on Day 4.

## Day 5 development assistance — 2026-12-26

Lakshit approved the previously proposed pricing catalogue and deterministic optimization engine direction. Codex used official provider pricing/model documentation to implement typed static price records and source/date metadata, a planning-tier score matrix with judgment explicitly documented, deterministic per-workload calculations, browser-local workload persistence, dashboard summaries, and Node built-in tests. No TokenPilot runtime LLM prompt, endpoint, or AI intake was added. Catalogue task-fit scores are heuristic and do not claim comparative benchmark results. DeepSeek's third current direct-API tier and model-specific Together batch rates were not invented where official pages did not establish them. The new browser flows have not yet been manually reviewed by Lakshit.

## Day 2 chat transition

On 2026-12-23, Lakshit asked to move to a new chat immediately after requesting project-state recovery. No Day 2 product prompt or feature implementation occurred in that transition. The Day 1 AI-written calculator remains unreviewed and manually untested by Lakshit.

Later on Day 2, Codex continued the beginner lesson interactively (LLM vs training data, tokens, input/output, API request count, workload, average tokens, per-million pricing, and monthly/annual cost). Lakshit demonstrated several basic answers. The lesson paused before deterministic-calculation understanding was checked and before the TypeScript code walkthrough/manual test. No new product prompt or application implementation was generated during that learning exchange.
