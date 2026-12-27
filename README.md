# TokenPilot

TokenPilot is a free LLM cost-optimizer MVP for engineering teams that want to estimate API spend and compare deterministic cost-saving scenarios. The dashboard supports editable multi-workload estimates and optional Gemini-powered extraction of workload fields; all prices, optimization, and savings calculations stay in application code.

## Status

Manual workload entry, local browser persistence, deterministic optimization, optional Gemini intake, result recommendations, report capture, public report pages, shared-limit source code, and email integration source are implemented. Supabase and Resend still require owner setup, so live storage/email are unverified; deployment and remaining assignment deliverables are pending.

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

For optional workload extraction and report capture, copy `.env.example` to `.env.local`. `GEMINI_API_KEY` must belong to an unbilled Gemini Free project. For report persistence, create a Supabase Free project, apply `supabase/migrations/202612270001_mvp5_reports_and_limits.sql`, and set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and a random `RATE_LIMIT_HMAC_SECRET` (at least 32 characters). For report email, set `RESEND_API_KEY` and `RESEND_FROM_EMAIL`; Resend requires a verified sender domain for recipients other than the account owner's test address. Set `REPORT_BASE_URL` to the public HTTPS origin before production. Keep every secret in ignored `.env.local`; never prefix server secrets with `NEXT_PUBLIC_`. No paid fallback is configured. On 2026-12-27, the official free pages listed Supabase Free as $0 with 500 MB database and Resend Free as $0 with 3,000 emails/month and 100/day; see `PRICING_SOURCES.md` for source links and limitations.

Gemini free-tier descriptions are sent to Google, may be used to improve Google products, and may be read by human reviewers. Do not submit personal, confidential, or customer information. Manual entry remains available without a key.

## Decisions

Trade-offs: workloads in the calculator remain browser-local while emailed report snapshots are saved to Supabase; public report links are accessible to anyone holding the UUID link; report email is attempted only after persistence and “accepted” does not mean delivered; daily Gemini spending reserves a conservative amount and never refunds failed attempts; free-tier Supabase/Resend limits are prototype-scale and no paid fallback is enabled.

## Deployment

Not deployed. Supabase Free may pause after one week of inactivity and does not provide automatic database backups. Resend Free currently allows 3,000 emails/month and 100/day. Stay within those free limits; never enable paid billing.
