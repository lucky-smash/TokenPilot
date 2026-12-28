# Post-submission work log

## 2026-12-28 — Production report and email verification

This work happened after the assignment submission and is not part of Day 6. It does not change the six dated entries or 16.25 cumulative hours in `BUILD_LOG.md`.

The owner reports that replacing the Supabase secret key in local and Vercel Production resolved the report submission failure. The owner then manually verified that production report submission succeeded, the public report opened in Chrome Incognito without authentication, Resend delivered an actual email to the registered account's Gmail inbox, and the saved report opened from the email link. The visible values matched the dashboard: $100.00 current monthly cost, $10.70 provider-optimized monthly cost, $8.56 fictional Meterline scenario, and $1,097.28 estimated annual savings.

On the deployed report page, automated HTTP inspection found the expected horizontal TokenPilot brand markup, Copy Link, X and LinkedIn share controls, canonical/Open Graph/Twitter metadata, and a dynamic Open Graph image route returning a PNG. The page HTML did not contain an email-address match. The source-level public snapshot test excludes private lead fields. The actual clipboard action and social platform crawler previews were not independently tested.

Resend was configured with `onboarding@resend.dev`. This onboarding sender is restricted to the registered Resend account email until a custom domain is verified. No custom domain or paid service was enabled. Broader credential rotation remains deferred by the owner; the remaining exposure risk is unresolved. No credential value is recorded here.

The earlier production failure and local synthetic integration checks remain documented in `DEBUGGING_LOG.md` and `TESTS.md`; the owner-reported production success above supersedes the earlier production-failure status. No additional hours, customer interviews, or personal reflection are claimed.
