# Architecture

## Current setup

Next.js App Router, React, TypeScript, Tailwind CSS, and ESLint. `src/app/page.tsx` is the public landing page. `src/app/app/page.tsx` renders the dashboard shell and imports `src/app/workload-calculator.tsx`, a Client Component because it uses React state for editable workload inputs. The price catalogue is typed static data. Browser workload rows are stored in localStorage on the current device; no backend or cross-device synchronization exists.

## System diagram

```text
Public visitor → `/` landing page → `/app` dashboard
                                    ↓ Client Component workload manager
                                    workload array in React state
                                    ↙ optional plain-English extraction
                 Client Component → `/api/workload-intake` (server only)
                                    ↓ fixed free-tier Gemini model
                                    ↓ runtime schema validation
                                    ↓ user review and edit (unknowns stay blank)
                                    ↕ validated localStorage snapshot
                                    `src/lib/workload.ts`
                                    ↓ `calculateWorkloadOptimization`
                                    static sourced catalogue + task fit
                                    ↓ disjoint model/routing/cache/batch cohorts
                                    provider estimate → assumed Meterline 20%
                                    ↓ per-line alternatives, savings and totals
```

## Planned data flow

The optional intake sends the text to a server-only Next.js route. The route calls one fixed Gemini free-tier model for extraction only, validates the returned shape against the catalogue and allowed enums, then returns a draft. The browser marks extracted values, leaves missing values empty, and requires the user to review and confirm each workload before it is added. Only accepted structured workloads and the existing calculator inputs are saved in localStorage; the source description is not saved. The deterministic optimizer receives an ordinary validated workload and performs all price math and recommendations. No account, backend, public report, or cross-device persistence exists.

## Deterministic estimate order and limits

`src/lib/optimization.ts` first calculates current monthly and annualized spend from requests, average input/output tokens, and the catalogue rate (including a documented long-context rate where the average input crosses its threshold). It then selects quality-floor-eligible alternatives and allocates the editable assumed route share to the cheapest lower-cost candidate; the remaining share goes to a second lower-cost candidate, or stays on the current model if no candidate exists. The cohorts do not overlap. Cache-read and batch discounts are applied to their separate request shares; because overlap between those shares is not collected, cache is limited to the non-batch share. Meterline's fictional 20% is applied once to the resulting provider estimate. `tests/optimization.test.mts` checks the savings ledger identity.

The default 80% routing share is a visible scenario assumption and can be edited; it is not a measured traffic policy. Cache estimates assume warm reads and omit cache creation/refresh costs. Explicit cache storage models that need retention duration receive no caching savings. DeepSeek has no documented discounted batch rate in the checked direct API catalogue; Together's batch discount is unverified per selected model. These are reported as unsupported, not filled with a generic discount. The catalogue's task-fit tiers are provider-doc-informed planning heuristics, not benchmark-equivalent quality guarantees (`MODEL_TIERS.md`).

## Stack choice

Next.js provides page routing and server-side route handlers in one TypeScript project. TypeScript helps make workload and pricing data shapes explicit. App Router maps files under `src/app` to routes. Server Components render on the server by default; a Client Component is needed when browser interaction or React state is required.

## Cost and latency bounds

The route accepts at most 4,000 JavaScript string characters; the assignment asks for a maximum input length but gives no numeric value, so 4,000 is our chosen limit. It times out after 12 seconds, allows five requests per IP per minute and 50 requests per process per UTC day, and uses only `gemini-3.5-flash-lite`, whose official pricing page lists free-tier input and output as free. The API key belongs in ignored `.env.local` and must be created in a free project without billing; no paid model or fallback is configured. Gemini documents free-tier content use for product improvement, so the UI warns users not to send private or confidential data. Missing key, invalid output, provider errors, timeout, and rate limits all return clear manual-entry fallback messages.

The counters are in-memory because this feature is currently for local development and user verification. They reset on process restart and are not shared between multiple server instances, so they do **not** remain effective as a per-IP limiter or hard daily spend cap in serverless deployment. Do not publicly deploy this route until rate-limit and daily-budget counters are backed by shared durable storage. Free-tier access is project-dependent; if Google does not offer free access to the selected model, the app falls back to manual input rather than billing or switching providers. The code cannot inspect whether a configured Google project has billing enabled; using an unbilled project is a required operator step, not a software-enforced guarantee.

## At 10,000 reports/day

Not yet designed. Revisit persistence, cache strategy, queueing, observability, and shared rate-limit state using actual workload data before claiming a scale design.
