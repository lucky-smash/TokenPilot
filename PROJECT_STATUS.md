# Project Status — Read This First Next Session

**Last updated:** 2026-12-23

**Next development day:** Day 2 — 2026-12-23
**Assignment deadline:** release date + 6 days, 11:59 PM IST. The PDF has no release date; verify it from the original assignment message.

## Day 2 chat transition

Lakshit reported 2 actual hours on Day 2. He began an interactive introduction to LLM/API terminology and pricing, then paused the full code walkthrough to prioritize the pre-midnight commit. Day 2 is being closed because he explicitly requested today's log and commit.

## Exact handover point

Day 1 is closed. Day 2 learning covered LLM/API, tokens, input/output, API requests, workload, average tokens, per-million pricing, monthly/annual costs, and synthetic data. Lakshit has not yet walked through the calculator code line by line. He saw the calculator and shared a screenshot with changed values; this is an ad hoc browser observation, not the complete manual test checklist. No new feature was implemented today.

The calculator implementation was interrupted after Codex wrote it before Lakshit had learned the concepts. It remains preserved. The TypeScript price-state inference issue was fixed with `useState<number>`. Today's automated verification passed; the full source walkthrough and systematic manual checks remain pending.

## Start Day 2 here

1. Read `AGENTS.md`, this file, `REQUIREMENTS.md`, `BUILD_LOG.md`, `ARCHITECTURE.md`, relevant `PROMPTS.md` entries, and recent Git history/status.
2. Explain the calculator and the pricing formula before asking Lakshit to manually test it.
3. Guide the manual checks listed below and confirm understanding with practical questions.
4. Explain the next assignment requirement. Wait for explicit approval before editing application code.

## AI-written code to review

These files were written or changed by Codex and have not yet been reviewed and manually tested by Lakshit:

- `src/data/pricing.ts` — `INITIAL_MODEL_PRICING`, OpenAI `gpt-6.1-terra` Standard short-context preset, $1 input / $5 output per 1M tokens (source and checked date recorded in `PRICING_SOURCES.md`).
- `src/lib/cost.ts` — `safeNonNegative` and `calculateWorkloadCost`. It multiplies monthly request volume by average input/output tokens, converts each token total to a per-million price, adds input/output cost, then annualizes monthly cost by ×12.
- `src/app/workload-calculator.tsx` — `WorkloadCalculator`, editable input state, synthetic defaults (10,000 requests, 5,000 input tokens and 1,000 output tokens each), price inputs, and live estimate rendering.
- `src/app/page.tsx` — imports and renders `WorkloadCalculator` in place of the earlier placeholder.
- `src/app/globals.css` — calculator and responsive form styles.

The calculator supports one workload line and estimates baseline token charges only. It does not support the full provider/model catalogue, multiple workloads, task/quality fields, persistence, caching, batching, routing, recommendations, or savings analysis. Synthetic website-audit values are not Audaitly/SolutionBowl data.

## Manual verification still pending

The screenshot observation used 20,000 requests, 5,000 input tokens, 1,000 output tokens, and edited prices of $100/$5 per 1M. The displayed $10,100/month matches that input calculation. The model label stayed on its preset despite the edited rate; note the mismatch, but do not fix it without approval.

Formal checks remain: reset to 10,000 requests and $1/$5 (expected 50M input=$50, 10M output=$50, total **$100/month**, **$1,200 annualized**); double requests (expected $200/month); change rates and calculate; set requests to zero (expected $0); reset (expected defaults restored). Continue one check at a time and capture Lakshit’s actual observations. Start `npm run dev` if needed.

## Day 1 work and technical issues

- Lakshit reported 3 actual hours. His learning and challenge are recorded in Day 1 of `BUILD_LOG.md`.
- On 2026-12-23, `npm run lint`, `npm run typecheck`, and `npm run build` all passed.
- Earlier typecheck/build failed because `useState` inferred price state as literal `1` and `5`; `useState<number>` fixed it.
- No full browser manual test was run today.
- Initial npm/Git operations were denied in the restricted shell and succeeded with elevated access. Latest Next/ESLint scaffold packages warned against Node 22.12; Next 15/ESLint 9 were selected. An audited-safe TypeScript ESLint dependency still warns that it wants Node 22.13+.
- A PostCSS audit issue was resolved using an 8.5.23 override; latest audit reported zero vulnerabilities.
- Git initially lacked author email; Lakshit supplied a GitHub no-reply address. Initial repository commit was pushed successfully.
- Customer outreach has not happened. Only an unsent draft/guide exists at `docs/CUSTOMER_DISCOVERY_STARTER.md`.

## Requirements progress

- MVP-1: partial — one manual line, no catalogue/multi-line/persistence.
- MVP-3: partial — baseline deterministic input/output cost only, no optimization levers.
- MVP-2 and MVP-4–6: not implemented.
- Initial Day 1 work (assignment/environment/project/docs, initial calculator, synthetic demo, price formula study) is done. Outreach is still pending; no customer conversations are claimed.
- Automated assignment tests, CI, deployment, Lighthouse, screenshots, video, and final submission are pending.
- Exact assignment deadline date still needs the PDF release date.

## Git state at handover

- Latest commit before tonight’s close: `c7cbc0254a6a173f9d8c1a9d6f08765484b2a567`, dated 2026-12-22, `chore: initialize TokenPilot assignment workspace`.
- `main` tracks the supplied `origin` repository. Today's existing calculator/documentation work was reviewed; secret-pattern scan found no common credential patterns or sensitive filenames. `git diff --check` passed, and generated `node_modules`, `.next`, and TypeScript build info are ignored.
- Lakshit explicitly authorized tonight’s commit and push. Verify the resulting commit hash/date and remote ref after pushing; do not backdate.

## Exact next task

Resume learning from deterministic calculations. Then walk through `safeNonNegative`, `calculateWorkloadCost`, React state, and input-to-result flow; guide the formal manual checks one at a time. No more feature implementation until Lakshit understands the calculator and approves the next task.
