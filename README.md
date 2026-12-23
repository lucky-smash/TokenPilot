# TokenPilot

TokenPilot is an early-stage LLM cost optimizer concept for teams that want a clearer view of API spend and practical cost-saving options. The current app includes a one-line manual token-cost calculator with editable workload volumes and price inputs, using a clearly labelled synthetic website-audit example.

## Status

The initial manual single-workload token calculator is implemented; lint, typecheck, and production build pass. Browser manual testing is pending. Multi-workload support, persistence, AI intake, optimization recommendations, deployment, screenshots, and demo video are not implemented yet.

## Project map

| Area | Files | Purpose |
|---|---|---|
| Start here | `PROJECT_STATUS.md`, `AGENTS.md` | Next-session handoff and permanent working rules. |
| Assignment | `REQUIREMENTS.md` | Traceable list of requirements from the supplied PDF. |
| Web app | `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css` | Homepage route, shared page shell/metadata, and styles. |
| Tooling | `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `.gitignore` | Dependencies, checks, framework config, and ignored local/generated files. |
| Engineering evidence | `ARCHITECTURE.md`, `TESTS.md`, `BUILD_LOG.md`, `RETRO.md`, `docs/INTERVIEW_PREP.md` | Architecture, verification, daily record, retrospective, and learning prep. |
| Product and business | `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `PROMPTS.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `CUSTOMER_CONVERSATIONS.md`, `LANDING_COPY.md`, `METRICS.md` | Required product, research, and business evidence. These are skeletons until genuine work is done. |
| Supplemental notes | `docs/` | Project notes that are not required as root-level submission files. |
| Day 1 learning and discovery prep | `docs/PRICING_BASICS.md`, `docs/CUSTOMER_DISCOVERY_STARTER.md` | Token-cost formula/example and an unsent interview guide. |

Assignment-required Markdown files stay at the repository root because the PDF says their exact filenames and location are mandatory.

## Quick start

Use Node.js 22.12.0 or another version compatible with the pinned toolchain. Install with `npm install`, start the local server with `npm run dev`, run lint with `npm run lint`, check TypeScript with `npm run typecheck`, and create a production build with `npm run build`.

## Environment variables

None are required for the initial homepage. Future variables will be documented here when integrations are added.

## Decisions

Trade-offs will be recorded as implementation decisions are made.

## Deployment

Not deployed.
