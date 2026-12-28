# TokenPilot

TokenPilot is a free LLM API cost-planning tool for engineering teams comparing model choices and optimization scenarios. It accepts structured workload inputs, estimates costs deterministically from a sourced model catalogue, and can optionally extract workload fields from plain English for the user to review.

## Current status

On 2026-12-28, the owner manually verified production report submission, saved public report access in Chrome Incognito, Resend email delivery to the registered account Gmail, and opening the saved report from the email link. The displayed totals matched the dashboard: $100.00 current monthly, $10.70 provider optimized, $8.56 fictional Meterline scenario, and $1,097.28 estimated annual savings. The owner reports that replacing the Supabase secret key in local and Vercel Production resolved the earlier submission failure. Automated checks also confirmed that the production report HTML contains the logo, Copy Link/X/LinkedIn controls and social metadata, and that its dynamic Open Graph image returns a PNG. The clipboard interaction was not automated. Resend's `onboarding@resend.dev` sender is restricted to the registered account email until a custom domain is verified; arbitrary-recipient delivery remains unavailable. Credential rotation beyond the reported Supabase-key replacement remains deferred and is an unresolved security risk. Production URL: [https://token-pilot-ydw7.vercel.app](https://token-pilot-ydw7.vercel.app).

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

Apply `supabase/migrations/202612270001_mvp5_reports_and_limits.sql` to the Supabase project before enabling reports. Report snapshots are public to anyone with the link; lead information is stored separately. The owner verified actual inbox delivery to the registered Resend account email on 2026-12-28. Resend's onboarding sender cannot deliver to arbitrary recipients without a verified domain. No paid fallback is configured.

## Decisions and trade-offs

1. Next.js App Router combines public pages and server-only API routes in one TypeScript app; the trade-off is a framework-specific deployment surface.
2. Cost math is deterministic TypeScript, while Gemini only extracts fields; this is easier to audit but does not automatically prove model quality.
3. Workload editing is local to the browser, while explicitly submitted reports and separate lead details use Supabase; there is no user account or cloud sync for drafts.
4. A public UUID report link is easy to share, but anyone who gets the link can view its sanitized snapshot.
5. Free-tier infrastructure and conservative fixed limits support a no-budget MVP, but inactivity, quotas, missing backups, and unavailable transactional email limit operational reliability.

## Deployment

The required GitHub Actions workflow is in `.github/workflows/ci.yml`. It runs lint, type-check, tests, and a production build on pushes and pull requests targeting `main`. The previous logo-fix commit `bbce2a5` passed CI and deployed to Vercel; this documentation update will trigger a fresh run after push.

The production URL is https://token-pilot-ydw7.vercel.app. Earlier on 2026-12-28, a production report request failed with `503 shared_limits_unavailable` and an existing report showed a storage configuration error. The owner reports that replacing the Supabase secret key in local and Vercel Production resolved this. The owner then manually verified report submission, public access in Chrome Incognito, actual Resend delivery to the registered account Gmail, and opening the report link from the email. The returned report values matched the dashboard. Server-side production settings are `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `RATE_LIMIT_HMAC_SECRET`, and `REPORT_BASE_URL`; no secret values are stored here. `RESEND_API_KEY` plus `RESEND_FROM_EMAIL=onboarding@resend.dev` enabled the reported test. The onboarding sender can only deliver to the registered account address until a custom domain is verified. Keep Gemini on a no-billing eligible project. No paid billing is required or authorized.

## Evidence and research limits

Three fully documented qualifying customer interviews have not been completed. One genuine 10-minute technical discussion occurred; detailed answers from the contacted people remain pending. See `CUSTOMER_CONVERSATIONS.md`. Do not interpret catalogue task-fit tiers or estimated savings as measured model quality or guaranteed savings.
