# TokenPilot

TokenPilot is a free LLM cost-optimizer MVP for engineering teams that want to estimate API spend and compare deterministic cost-saving scenarios. The dashboard supports editable multi-workload estimates and optional Gemini-powered extraction of workload fields; all prices, optimization, and savings calculations stay in application code.

## Status

Manual workload entry, local browser persistence, deterministic optimization, and optional Gemini intake are implemented. Gemini intake still needs owner-led browser verification with a free-tier key; deployment and remaining assignment deliverables are pending.

## Project map

| Area | Files | Purpose |
|---|---|---|
| Start here | `PROJECT_STATUS.md`, `AGENTS.md` | Next-session handoff and permanent working rules. |
| Assignment | `REQUIREMENTS.md` | Traceable list of requirements from the supplied PDF. |
| Web app | `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css` | Homepage route, shared page shell/metadata, and styles. |
| Tooling | `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `.gitignore` | Dependencies, checks, framework config, and ignored local/generated files. |
| Engineering evidence | `ARCHITECTURE.md`, `TESTS.md`, `BUILD_LOG.md`, `RETRO.md`, `INTERVIEW_PREPARATION.md` | Architecture, verification, daily record, retrospective, and interview preparation. |
| Product and business | `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `PROMPTS.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `CUSTOMER_CONVERSATIONS.md`, `LANDING_COPY.md`, `METRICS.md` | Required product, research, and business evidence. These are skeletons until genuine work is done. |
| Supplemental notes | `docs/` | Project notes that are not required as root-level submission files. |
| Day 1 learning and discovery prep | `docs/PRICING_BASICS.md`, `docs/CUSTOMER_DISCOVERY_STARTER.md` | Token-cost formula/example and an unsent interview guide. |

Assignment-required Markdown files stay at the repository root because the PDF says their exact filenames and location are mandatory.

## Quick start

Use Node.js 22.12.0 or another version compatible with the pinned toolchain. Install with `npm install`, start the local server with `npm run dev`, run lint with `npm run lint`, check TypeScript with `npm run typecheck`, run automated tests with `npm test`, and create a production build with `npm run build`.

## Environment variables

For optional workload extraction, copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` to a key created for a Gemini API free-tier project with no Cloud Billing account linked. Do not add `NEXT_PUBLIC_` to this variable; it is read only by the server route. Keep the key in `.env.local`, which Git ignores. If Google requires billing to enable the project, stop and use manual input; TokenPilot has no paid model or provider fallback.

Gemini free-tier descriptions are sent to Google, may be used to improve Google products, and may be read by human reviewers. Do not submit personal, confidential, or customer information. Manual entry remains available without a key.

## Decisions

Trade-offs will be recorded as implementation decisions are made.

## Deployment

Not deployed.
