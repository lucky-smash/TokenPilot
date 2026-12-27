# TokenPilot

TokenPilot is a free LLM API cost-planning tool for engineering teams comparing model choices and optimization scenarios. It accepts structured workload inputs, estimates costs deterministically from a sourced model catalogue, and can optionally extract workload fields from plain English for the user to review.

## Current status

Local report creation, Supabase persistence, public report loading, and persistence after browser refresh were manually verified on 2026-12-27. The shared report limit also returned its expected limit message after repeated submissions. Resend delivery is not verified and remains unavailable because no verified sending domain is configured. Production deployment is available at [https://token-pilot-ydw7.vercel.app](https://token-pilot-ydw7.vercel.app). The submission commit is pushed to `main`; confirm its Vercel deployment reaches Ready before treating these latest changes as live.

## Screenshots and demo

- Verified batch scenario: [batch optimization screenshot](docs/screenshots/manual-testing/batch-100-percent.png).
- Two additional assignment screenshots: pending owner capture; no files are claimed here.
- Demo video: pending owner recording and link.

These are submission evidence blockers. The existing screenshots referenced in `TESTS.md` were not all available as repository files.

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
| `RESEND_API_KEY` | Optional server-only sending key. Leave unset while sender-domain setup is unavailable. |
| `RESEND_FROM_EMAIL` | Address on a verified domain. Email delivery is unavailable until such a domain is configured. |

Apply `supabase/migrations/202612270001_mvp5_reports_and_limits.sql` to the Supabase project before enabling reports. Report snapshots are public to anyone with the link; lead information is stored separately. Resend acceptance would mean provider acceptance, not confirmed inbox delivery. No paid fallback is configured.

## Decisions and trade-offs

1. Next.js App Router combines public pages and server-only API routes in one TypeScript app; the trade-off is a framework-specific deployment surface.
2. Cost math is deterministic TypeScript, while Gemini only extracts fields; this is easier to audit but does not automatically prove model quality.
3. Workload editing is local to the browser, while explicitly submitted reports and separate lead details use Supabase; there is no user account or cloud sync for drafts.
4. A public UUID report link is easy to share, but anyone who gets the link can view its sanitized snapshot.
5. Free-tier infrastructure and conservative fixed limits support a no-budget MVP, but inactivity, quotas, missing backups, and unavailable transactional email limit operational reliability.

## Deployment

The required GitHub Actions workflow is in `.github/workflows/ci.yml`. It runs lint, type-check, tests, and a production build on pushes and pull requests targeting `main`. GitHub checks are not yet verified because the workflow has not run remotely.

The production URL is https://token-pilot-ydw7.vercel.app. Before relying on the new deployment, rotate any provider keys exposed during local configuration, then add the required server variables (`GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, and `RATE_LIMIT_HMAC_SECRET`) in Vercel Project Settings → Environment Variables. Set `REPORT_BASE_URL` to `https://token-pilot-ydw7.vercel.app`. Keep Resend variables unset until a verified sender domain is available. No paid billing is required or authorized.

## Evidence and research limits

Three fully documented qualifying customer interviews have not been completed. One genuine 10-minute technical discussion occurred; detailed answers from the contacted people remain pending. See `CUSTOMER_CONVERSATIONS.md`. Do not interpret catalogue task-fit tiers or estimated savings as measured model quality or guaranteed savings.
