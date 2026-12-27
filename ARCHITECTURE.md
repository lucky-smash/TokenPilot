# Architecture

## Current setup

Next.js App Router, React, TypeScript, Tailwind CSS, and ESLint. `src/app/page.tsx` is the public landing page. `src/app/app/page.tsx` renders the dashboard shell and imports `src/app/workload-calculator.tsx`, a Client Component because it uses React state for editable workload inputs. The price catalogue is typed static data. Workload rows remain in localStorage on the current device; report snapshots and separate lead records can use the server-only Supabase REST API after project setup.

## System diagram

```text
Public visitor → `/` landing page → `/app` dashboard
                                    ↓ Client Component workload manager
                                    workload array in React state
                                    ↙ optional plain-English extraction
                 Client Component → `/api/workload-intake` (server only)
                                    ↓ fixed free-tier Gemini model
                                    ↓ runtime schema validation
                                    ↓ user review and edit (unknowns stay blank)
                                    ↕ validated localStorage snapshot
                                    `src/lib/workload.ts`
                                    ↓ `calculateWorkloadOptimization`
                                    static sourced catalogue + task fit
                                    ↓ disjoint model/routing/cache/batch cohorts
                                    provider estimate → assumed Meterline 20%
                                    ↓ per-line alternatives, savings and totals
                                    ↓ lead form → `/api/reports`
                                    ↓ atomic Supabase report + lead insert
                                    ↓ Resend transactional email with `/r/{uuid}`
                    `/r/{uuid}` → server-only sanitized snapshot lookup
                           ↘ dynamic Open Graph image and Twitter/X preview tags
                           ↘ copy-link, X, and LinkedIn sharing controls
```

## MVP-5 source data flow

The optional intake sends text to a server-only Next.js route. The route first consumes a shared per-IP limit and reserves the worst-case Gemini request amount in Supabase; if either check is unavailable, the AI request fails closed and the UI keeps manual input available. Gemini extracts fields only; server validation and user review occur before localStorage is updated. The source description is not saved. Cost math stays in `calculateWorkloadOptimization`.

After results, the lead form sends only the email, optional company/role/monthly-spend band, consent, and structured workload rows to `/api/reports`. The server validates the body, recomputes the report deterministically, removes custom workload names and all lead details from the public snapshot, and inserts the report snapshot and PII in separate tables in one database transaction. Tables have RLS enabled and no browser-facing policies; the Supabase secret API key is read only on the server and sent only in the `apikey` header. Resend is called only after the database transaction succeeds. The email API response is described as accepted, not delivered. If email sending is unavailable or rejected, the API returns the real saved link and says the message was not accepted. Public `/r/{uuid}` pages and their generated metadata/image fetch only the sanitized report snapshot. The 1200×630 Open Graph image uses the saved estimated annual savings figure; page metadata supplies canonical, Open Graph, and Twitter/X large-image card tags. Copy-link, X, and LinkedIn controls share the public URL. Invalid IDs and missing snapshots produce a 404; temporary storage errors show an unavailable state. Real reports require configured Supabase.

## Deterministic estimate order and limits

`src/lib/optimization.ts` first calculates current monthly and annualized spend from requests, average input/output tokens, and the catalogue rate (including a documented long-context rate where the average input crosses its threshold). It then selects quality-floor-eligible alternatives and allocates the editable assumed route share to the cheapest lower-cost candidate; the remaining share goes to a second lower-cost candidate, or stays on the current model if no candidate exists. The cohorts do not overlap. Cache-read and batch discounts are applied to their separate request shares; because overlap between those shares is not collected, cache is limited to the non-batch share. Meterline's fictional 20% is applied once to the resulting provider estimate. `tests/optimization.test.mts` checks the savings ledger identity.

The default 80% routing share is a visible scenario assumption and can be edited; it is not a measured traffic policy. Cache estimates assume warm reads and omit cache creation/refresh costs. Explicit cache storage models that need retention duration receive no caching savings. DeepSeek has no documented discounted batch rate in the checked direct API catalogue; Together's batch discount is unverified per selected model. These are reported as unsupported, not filled with a generic discount. The catalogue's task-fit tiers are provider-doc-informed planning heuristics, not benchmark-equivalent quality guarantees (`MODEL_TIERS.md`).

## Stack choice

Next.js provides page routing and server-side route handlers in one TypeScript project. TypeScript helps make workload and pricing data shapes explicit. App Router maps files under `src/app` to routes. Server Components render on the server by default; a Client Component is needed when browser interaction or React state is required.

## Cost and latency bounds

The intake route accepts at most 4,000 JavaScript string characters, uses only `gemini-3.5-flash-lite`, and times out after 12 seconds. Its five-per-IP-per-minute limiter and daily spend counter are atomic PostgreSQL RPCs, shared across instances. Each generation attempt reserves $0.50 before the provider call. That exceeds the calculated $0.4784128 theoretical maximum at the current official standard rates, using Gemini's documented 1,048,576 input and 65,536 output token model limits. The database has a $5/day UTC cap, so at most ten worst-case reservations are accepted per day. Reservations are never refunded, including timeout/provider failure, to keep the cap conservative. No retries, grounding, or extra tools are enabled. Google's Free tier currently lists text input and output as free, but the application still tracks this paid-rate equivalent; use an unbilled project and do not enable billing. The model pricing and limit should be reviewed if Google changes either.

On 2026-12-27, the owner manually verified local report creation and Supabase persistence by opening the generated public report and refreshing it successfully. Repeated report submissions then showed the shared rate-limit message. This is local end-to-end evidence for report creation/lookup and rate limiting, not a deployment-scale concurrency test. Resend delivery remains unavailable because the owner does not have a verified sending domain; no email delivery is claimed. Supabase Free can pause after a week of inactivity and does not include automatic backups. Price-alert interest can be recorded, but automated provider-price monitoring is not implemented. Free-tier/no-billing status is an operator responsibility; the code does not inspect Google billing configuration.

## At 10,000 reports/day

Not yet designed. The free Supabase tier and Resend quotas are prototype-scale only. Revisit retention, database backups, email quotas, queueing, observability, and shared rate-limit state using actual workload data before claiming a 10,000-reports/day scale design.
