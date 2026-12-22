# Architecture

## Current setup

Next.js App Router, React, TypeScript, Tailwind CSS, and ESLint. The initial homepage is a server-rendered route with no client state or external services.

## System diagram

```text
Visitor → Next.js page (src/app/page.tsx) → static initial homepage
```

## Planned data flow

Not implemented yet. Planned: browser workload input → server-side intake route for optional LLM extraction → schema validation and user review → deterministic cost engine → report page and persistence. Numerical costs and recommendations will remain outside the LLM.

## Stack choice

Next.js provides page routing and server-side route handlers in one TypeScript project. TypeScript helps make workload and pricing data shapes explicit. App Router maps files under `src/app` to routes. Server Components render on the server by default; a Client Component is needed when browser interaction or React state is required.

## Cost and latency bounds

Not implemented. The future intake endpoint must enforce per-IP rate limits, input length limits, timeout handling, and a hard daily LLM spend cap of at most $5.

## At 10,000 reports/day

Not yet designed. Revisit persistence, cache strategy, queueing, observability, and shared rate-limit state using actual workload data before claiming a scale design.
