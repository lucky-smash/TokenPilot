# TokenPilot

TokenPilot is a free LLM API cost-planning tool for engineering teams comparing model choices and optimization scenarios. It accepts structured workload inputs, estimates costs deterministically from a sourced model catalogue, and can optionally extract workload fields from plain English for the user to review.

## Current status

Local report creation, persistence, public reload, sanitized output, social metadata, and OG image generation were verified with one clearly synthetic report on 2026-12-28. Resend was not called because its sender is unset. Production root and `/app` return HTTP 200, but an invalid report API request returns `503 shared_limits_unavailable`, and a saved report lookup shows a storage configuration error. Production report persistence is not currently verified; the Vercel Production Supabase environment/RPC setup needs correction. The owner deferred credential rotation for this assignment; previously exposed credentials should not be used for a public launch. Without a verified domain, Resend's onboarding sender can only be used for a restricted self-test to the account owner, not arbitrary report recipients. The production URL is [https://token-pilot-ydw7.vercel.app](https://token-pilot-ydw7.vercel.app).

## Screenshots and demo

- Verified batch scenario: [batch optimization screenshot](docs/screenshots/manual-testing/batch-100-percent.png).
- Production landing page: [landing screenshot](docs/screenshots/manual-testing/production-landing-2026-12-28.png).
- Production cost planner: [calculator screenshot](docs/screenshots/manual-testing/production-calculator-2026-12-28.png).
- Demo video: pending owner recording and link.

Three screenshots are now present. The demo video remains an owner capture task.

## Quick start

Use Node.js 22.12.0 and npm:

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open `http://127.0.0.1:3000/app`. Quality checks:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Environment variables

Copy `.env.example` to ignored `.env.local`. Keep every credential server-side; do not use a `NEXT_PUBLIC_` prefix.

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Optional server-only Gemini workload extraction. Use an eligible unbilled Free project; do not enable billing. |
| `SUPABASE_URL` | Supabase project URL. |
| `SUPABASE_SECRET_KEY` | Server-only Supabase Secret API key. Never expose it to a browser. |
| `RATE_LIMIT_HMAC_SECRET` | Random server-only value of at least 32 characters for hashing IPs. |
| `REPORT_BASE_URL` | Local: `http://127.0.0.1:3000`; deployment: the public HTTPS Vercel origin. |
| `RESEND_API_KEY` | Optional server-only sending key. Rotate any key exposed during setup before use. |
| `RESEND_FROM_EMAIL` | For restricted self-test only, `onboarding@resend.dev` can send to the Resend account owner's address. Sending to other recipients requires a verified domain. |

Apply `supabase/migrations/202612270001_mvp5_reports_and_limits.sql` to the Supabase project before enabling reports. Report snapshots are public to anyone with the link; lead information is stored separately. Resend acceptance would mean provider acceptance, not confirmed inbox delivery. No paid fallback is configured.

## Decisions and trade-offs

1. Next.js App Router combines public pages and server-only API routes in one TypeScript app; the trade-off is a framework-specific deployment surface.
2. Cost math is deterministic TypeScript, while Gemini only extracts fields; this is easier to audit but does not automatically prove model quality.
3. Workload editing is local to the browser, while explicitly submitted reports and separate lead details use Supabase; there is no user account or cloud sync for drafts.
4. A public UUID report link is easy to share, but anyone who gets the link can view its sanitized snapshot.
5. Free-tier infrastructure and conservative fixed limits support a no-budget MVP, but inactivity, quotas, missing backups, and unavailable transactional email limit operational reliability.

## Deployment

The required GitHub Actions workflow is in `.github/workflows/ci.yml`. It runs lint, type-check, tests, and a production build on pushes and pull requests targeting `main`. GitHub Actions passed for commit `0d0510c2f7d334f4492fa4210da89114c3743f5b` (run `52253716534`); later commits require their own check. Vercel reported “Deployment has completed” for that commit, though the production report service still failed its configuration check.

The production URL is https://token-pilot-ydw7.vercel.app. On 2026-12-28, `/` and `/app` returned HTTP 200, while a known saved report displayed “report storage not configured” and a non-writing invalid report API request returned `503 shared_limits_unavailable`. In source, production requires server-only `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (Secret API key format beginning `sb_secret_`), `RATE_LIMIT_HMAC_SECRET` (32+ characters), and `REPORT_BASE_URL=https://token-pilot-ydw7.vercel.app`. Confirm these are set in Vercel's Production scope and target the same Supabase project where the migration is applied, then redeploy and recheck a saved report. The owner deferred credential rotation for this assignment; exposed keys should not be reused for public launch. Keep Gemini on a no-billing eligible project. A Resend self-test is possible only after key rotation, using `onboarding@resend.dev` and the Resend account owner's address; arbitrary recipient delivery stays blocked until a domain is verified. No paid billing is required or authorized.

## Evidence and research limits

Three fully documented qualifying customer interviews have not been completed. One genuine 10-minute technical discussion occurred; detailed answers from the contacted people remain pending. See `CUSTOMER_CONVERSATIONS.md`. Do not interpret catalogue task-fit tiers or estimated savings as measured model quality or guaranteed savings.
