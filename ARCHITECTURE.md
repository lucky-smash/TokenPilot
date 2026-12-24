# Architecture

## Current setup

Next.js App Router, React, TypeScript, Tailwind CSS, and ESLint. `src/app/page.tsx` is the public landing page. `src/app/app/page.tsx` renders the dashboard shell and imports `src/app/workload-calculator.tsx`, a Client Component because it uses React state for editable workload inputs. There are no external services yet.

## System diagram

```text
Public visitor → `/` landing page → `/app` dashboard
                                    ↓ Client Component workload manager
                                    workload array in React state
                                    ↓ calculate each row with
                                    `calculateWorkloadCost`
                                    ↓ sum row token/cost estimates
                                    monthly and annualized summaries
```

## Planned data flow

Not implemented yet. Planned: browser workload input → server-side intake route for optional LLM extraction → schema validation and user review → deterministic cost engine → report page and persistence. Numerical costs and recommendations will remain outside the LLM.

## Stack choice

Next.js provides page routing and server-side route handlers in one TypeScript project. TypeScript helps make workload and pricing data shapes explicit. App Router maps files under `src/app` to routes. Server Components render on the server by default; a Client Component is needed when browser interaction or React state is required.

## Cost and latency bounds

Not implemented. The future intake endpoint must enforce per-IP rate limits, input length limits, timeout handling, and a hard daily LLM spend cap of at most $5.

## At 10,000 reports/day

Not yet designed. Revisit persistence, cache strategy, queueing, observability, and shared rate-limit state using actual workload data before claiming a scale design.
