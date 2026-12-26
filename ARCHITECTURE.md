# Architecture

## Current setup

Next.js App Router, React, TypeScript, Tailwind CSS, and ESLint. `src/app/page.tsx` is the public landing page. `src/app/app/page.tsx` renders the dashboard shell and imports `src/app/workload-calculator.tsx`, a Client Component because it uses React state for editable workload inputs. The price catalogue is typed static data. Browser workload rows are stored in localStorage on the current device; no backend or cross-device synchronization exists.

## System diagram

```text
Public visitor → `/` landing page → `/app` dashboard
                                    ↓ Client Component workload manager
                                    workload array in React state
                                    ↕ validated localStorage snapshot
                                    `src/lib/workload.ts`
                                    ↓ `calculateWorkloadOptimization`
                                    static sourced catalogue + task fit
                                    ↓ disjoint model/routing/cache/batch cohorts
                                    provider estimate → assumed Meterline 20%
                                    ↓ per-line alternatives, savings and totals
```

## Planned data flow

Optional AI intake, server persistence, reports, and sharing are not implemented. If added, the planned flow is browser workload input or optional server-side LLM extraction → schema validation and user review → deterministic cost engine → report page and persistence. Numerical costs and recommendations remain outside the LLM.

## Deterministic estimate order and limits

`src/lib/optimization.ts` first calculates current monthly and annualized spend from requests, average input/output tokens, and the catalogue rate (including a documented long-context rate where the average input crosses its threshold). It then selects quality-floor-eligible alternatives and allocates the editable assumed route share to the cheapest lower-cost candidate; the remaining share goes to a second lower-cost candidate, or stays on the current model if no candidate exists. The cohorts do not overlap. Cache-read and batch discounts are applied to their separate request shares; because overlap between those shares is not collected, cache is limited to the non-batch share. Meterline's fictional 20% is applied once to the resulting provider estimate. `tests/optimization.test.mts` checks the savings ledger identity.

The default 80% routing share is a visible scenario assumption and can be edited; it is not a measured traffic policy. Cache estimates assume warm reads and omit cache creation/refresh costs. Explicit cache storage models that need retention duration receive no caching savings. DeepSeek has no documented discounted batch rate in the checked direct API catalogue; Together's batch discount is unverified per selected model. These are reported as unsupported, not filled with a generic discount. The catalogue's task-fit tiers are provider-doc-informed planning heuristics, not benchmark-equivalent quality guarantees (`MODEL_TIERS.md`).

## Stack choice

Next.js provides page routing and server-side route handlers in one TypeScript project. TypeScript helps make workload and pricing data shapes explicit. App Router maps files under `src/app` to routes. Server Components render on the server by default; a Client Component is needed when browser interaction or React state is required.

## Cost and latency bounds

Not implemented. The future intake endpoint must enforce per-IP rate limits, input length limits, timeout handling, and a hard daily LLM spend cap of at most $5.

## At 10,000 reports/day

Not yet designed. Revisit persistence, cache strategy, queueing, observability, and shared rate-limit state using actual workload data before claiming a scale design.
