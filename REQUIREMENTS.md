# Credex Assignment Requirements

Source: `Web Dev Assignment 2026 Credex.pdf` (8 pages), supplied at `/Users/admin/Downloads/Web Dev Assignment 2026 Credex.pdf`.

The PDF is authoritative. The company and service called Meterline are fictional, and the product we build should be a free LLM cost optimizer that also serves as a lead-generation asset. Do not represent Meterline as a real customer or claim real customer savings without evidence.

## Timeline and evaluation

- The brief says the deadline is the release date plus six days at **11:59 PM IST**; late submissions are not reviewed. The PDF does not state the release date. The pasted project brief says December 27, 2026, but this needs confirmation against the actual date the assignment was shared.
- Six dated build-log entries are required, including a day-off entry with zero hours and a reason.
- Git commits must span at least five distinct calendar days within the six-day window. Conventional Commit prefixes are preferred. Do not fabricate commits or hours.
- Rubric: entrepreneurial thinking 25, engineering skills 15, thinking 15, programming skills 15, AI judgment 10, cost engine quality 10, discipline and effort 10.
- Three genuine customer conversations are required; fabricated conversations are an instant rejection risk.

## Verified project status — submission checkpoint (2026-12-28)

- Initial Next.js/TypeScript/Tailwind/ESLint setup and homepage exist. Day 4 had no product implementation. On Day 5, a 19-entry, six-provider public pricing catalogue, workload task/quality/optimization inputs, browser-local persistence, deterministic optimization estimates, dashboard result cards, and automated cost/persistence validation tests were implemented. The assignment asks for flagship, mid-tier, and smallest models from all six providers; DeepSeek's current direct API catalogue exposed only two distinct model IDs in the official documentation checked, so that provider-specific requirement remains incomplete rather than using an invented third entry.
- Local lint, typecheck, all 31 tests, and production build passed. GitHub Actions passed for commit `0d0510c2f7d334f4492fa4210da89114c3743f5b` (run `52253716534`), and GitHub showed both Vercel checks “Deployment has completed.” Public `/` and `/app` returned HTTP 200. Lighthouse mobile scores on `/app`: Performance 94, Accessibility 96, Best Practices 96, SEO 100. A synthetic report creation and public reload passed locally. Production report lookup still says storage is not configured, so production persistence is not verified. The configured Gemini key's no-billing/free-tier status and broader intake edit/save/fallback browser flow remain unverified.
- Required submission Markdown files exist. Items still requiring owner evidence or input are listed in `PROJECT_STATUS.md`; this repository does not contain the assignment PDF, so the extracted checklist is used as the working source of truth.
- The six-day commit history is preserved; the latest known remote commit before this checkpoint is `961cc5f363c920c8adb756b8296c4fa9315637ad`. Its GitHub Actions run passed. Current documentation and screenshot edits need a fresh CI run after push.
- The owner reported the assignment form was submitted on 2026-12-27; this cannot be independently verified from the repository.
- Day 1 pricing notes and a synthetic website-audit calculator scenario are present. Customer discovery: 3 contacts and 3 responses; one genuine 10-minute technical discussion occurred on Dec 25, and Lakshit reports receiving guidance about selecting models based on project requirements. Detailed responses remain pending; 0/3 fully documented qualifying interviews are complete. See the privacy-safe tracker in `CUSTOMER_CONVERSATIONS.md`; private WhatsApp evidence is not in the repository.
- Day 2 interactive learning covered LLM/API terminology, tokens, input/output, API calls, workloads, averages, token prices, synthetic data, and deterministic calculations. The source walkthrough and initial single-workload manual verification were completed on Day 3. Lakshit reported that the redesigned dashboard checklist passed on Day 4.

## MVP requirements

| ID | Requirement | Source | Status |
|---|---|---|---|
| MVP-1 | Workload input supports current models from OpenAI, Anthropic, Google/Gemini, Mistral, DeepSeek, and a hosted open-weight model provider. Include flagship, mid-tier, and smallest model for each. Multiple workload lines must capture provider/model, monthly requests, average input/output tokens, one of six task types (chat, classification/extraction, summarisation, code generation, RAG/Q&A, agentic/multi-step), quality requirement, repeated-prefix share, and batch-eligible request share. Persist form state across reloads. | PDF pp. 2–3 | Partial — 19 priced catalogue entries cover six providers; required inputs and localStorage persistence exist. Day 5 scenarios were reported passed. DeepSeek has only two verified current direct API entries, so the three-model requirement remains unmet. |
| MVP-2 | Plain-English intake uses an LLM to produce structured workload lines. Validate output against a code schema, let the user review/edit inferred fields before calculating, mark inferred values, and gracefully fall back to manual entry on failure, timeout, or invalid output. Product must remain usable with AI off. Include full prompt(s) in `PROMPTS.md`. | PDF p. 3 | Structured extraction, classification, evidence checks, review UI, fallback, and automated tests are implemented. Lakshit manually reported three regression scenarios passing (unrelated, relevant-incomplete, ambiguous). Detailed positive review/edit/save and additional fallback checks remain pending. Assignment controls now use shared Supabase RPCs in source; deployment behavior awaits Supabase setup and integration verification. The PDF gives no numeric input maximum; app choice is 4,000 characters. |
| MVP-3 | Deterministic cost engine calculates current costs from published prices, quality-aware model downgrades, provider-realistic caching, batch pricing, routing (documented split and rationale), and Meterline committed-capacity simulation at an explicitly assumed flat 20% off list price. Explain lever order and avoid double counting; e.g. do not count cache savings on a model already replaced. Ground model tiers by task type in public benchmarks, leaderboards, or provider documentation. Every price needs an official source and check date. | PDF p. 3 | In progress — baseline/monthly/annual pricing, quality-filtered alternatives, separate routed/downgraded request cohorts, provider cache/batch rates where verified, and Meterline's post-provider 20% assumption are implemented and covered by tests. `MODEL_TIERS.md` documents provider sources and judgment; no apples-to-apples benchmark claims. Cache writes/storage are excluded where inputs are unavailable. DeepSeek batch is unsupported; Together model-specific batch discounts are unverified and unsupported. |
| MVP-4 | Results show clear current/optimized monthly spend and annual savings, a per-line recommendation and reason, top three model options per line with price/quality/trade-off, and a chart of downgrade, caching, batch, and routing contributions. Savings above $1,000/month prominently surface Meterline; savings below $50/month or already-efficient setups are described honestly and offered a price-drop alert signup instead. | PDF pp. 3–4 | Implemented in source; detailed MVP-4 presentation is not yet manually verified. Deterministic chart, recommendation, alternatives, fictional Meterline scenario, and consent-gated price-alert lead form exist. Savings are labelled estimates, not guarantees. |
| MVP-5 | Capture email after results, with optional company, role, and monthly spend band. Persist data in a real backend (Supabase, Firebase, Cloudflare D1, Neon, or Postgres); send transactional report email with report link. Protect lead and LLM endpoints with per-IP rate limits, maximum input length, and a hard daily LLM-key spend cap of $5; document cap behavior. | PDF p. 4 | Local report submission, Supabase persistence, refresh reload, and the shared report-limit message were owner-verified. Production report lookup currently renders “storage not configured”; check Vercel server environment and re-verify after redeployment. Resend was not called; no verified sender domain exists. A restricted onboarding-sender self-test to the account owner's address may be run after key rotation, but arbitrary-recipient email remains blocked. Concurrent Gemini daily-cap behavior is unverified. Code reserves $0.50 per attempt under a $5 UTC-day cap; reservations are not refunded. No paid fallback is used. |
| MVP-6 | Each result has a unique public URL and rich share preview. Public report excludes email and company name while showing models, volumes, and savings. Generate dynamic Open Graph image with savings figure and Twitter/X card metadata. | PDF p. 4 | Public UUID report opened and persisted after refresh locally. Production root and app routes respond, but report lookup shows Supabase storage not configured and its Open Graph image returns 404. Production report persistence and social preview therefore remain unverified. Source uses a sanitized public snapshot. |

## Engineering, quality, and deployment

- Frontend may use React, Next.js, Vue, Svelte, Solid, or vanilla; TypeScript is strongly preferred. Explain the choice in `ARCHITECTURE.md`. Website builders and prebuilt dashboard templates are prohibited.
- Lighthouse on deployed mobile `/app`: 94 Performance, 96 Accessibility, 96 Best Practices, 100 SEO (one run, 2026-12-28).
- Keep secrets out of repository and client bundle; all LLM calls must be server-side/serverless.
- Bonus features (live spot-check, CSV import, price alerts, embeddable widget, launch post) are explicitly after a working MVP.
- Minimum eight automated tests: at least five cost-engine tests including one demonstrating no double counting, and at least two LLM-output validation tests.
- `.github/workflows/ci.yml` runs lint, type-check, tests, and build on pushes and pull requests to `main`. Commit `0d0510c2f7d334f4492fa4210da89114c3743f5b` passed GitHub Actions and both Vercel statuses completed; later commits require their own run.
- Deployment must be public and reachable on Vercel, Netlify, Cloudflare Pages, Render, Fly.io, or similar. Localhost screenshots do not count.

## Mandatory root documentation and submission

Submit one Google Form response. Missing any listed item means automatic rejection. Required items: public GitHub repository URL; live deployed URL; all following root-level Markdown files; and the evidence asked for in README.

| File | Required contents |
|---|---|
| `README.md` | 2–3 sentence product/user summary; 3 screenshots now present, demo video link still pending; install/run/deploy quick start and environment variables; five trade-offs in a Decisions section; deployed URL. |
| `ARCHITECTURE.md` | Mermaid/ASCII system diagram; plain-English input-to-report data flow; stack choice; LLM cost/latency bounds; what changes at 10,000 reports/day. |
| `BUILD_LOG.md` | One honest entry per day for all six days, exact format: `## Day N — YYYY-MM-DD`, `**Hours worked:** X`, `**Shipped today:** ...`, `**Learned:** ...`, `**Stuck on:** ...`, `**Tomorrow:** ...`. Git history is compared with it. |
| `RETRO.md` | Five answers, 150–400 words each: hardest bug and investigation; reversed decision; intake prompt evolution with a failure and fix; AI coding-tool use including a caught error; self-ratings (1–10) with one sentence each. |
| `TESTS.md` | Every automated test, file, coverage, and run command. |
| `PRICING_SOURCES.md` | Every engine price, official URL, and date checked. Include cache write/read prices where applicable. |
| `MODEL_TIERS.md` | Quality tiers per task type, a source for each placement, and where judgment was used. |
| `PROMPTS.md` | Full prompts, output schema, rationale, and approaches that failed. |
| `GTM.md` | 300–700 words: exact target user/job title and company stage, triggering moment/search, specific communities, concrete first-100-users plan for 30 days with no paid budget, one Meterline-only channel, week-one success metrics. |
| `UNIT_ECONOMICS.md` | 300–700 words: conversion value and margin/contract assumptions, channel CAC, report-to-call-to-customer conversion needed, and math for a possible $1M ARR in 18 months. |
| `CUSTOMER_CONVERSATIONS.md` | Three real 10–15 minute conversations with LLM API payers, 150–300 words each: name/initials, role, stage, approximate spend, 3+ direct quotes, surprise, product change. Fabrication is an instant rejection. |
| `LANDING_COPY.md` | Headline <=10 words; subheadline <=25; CTA; mocked social proof clearly labelled; five real FAQ questions, including “Is my data stored?” and “How accurate is this?”. |
| `METRICS.md` | 200–500 words: North Star and rationale, three input metrics, first instrumentation, and a pivot threshold. DAU is inappropriate for this occasional-use lead tool. |

## Rejection risks and integrity constraints

- Any missing submission item, late submission, unreachable deployment, or failure to meet the prescribed filenames/formats risks automatic rejection.
- Automated first-pass review makes repository structure and exact file naming material.
- A one-shot generated codebase does not demonstrate sustained work; keep meaningful dated commits and honest daily logs.
- Customer conversations must be real. Price and benchmark claims will be spot-checked. No secrets, private dependencies, invented savings, fabricated evidence, or unverified claims.
- AI is required only for intake. Keep cost math and recommendations deterministic, validate AI output, and bound failure, latency, and spend.

## Open question

Confirm the assignment release date from the original communication. The PDF provides a relative deadline only; therefore the exact deadline date cannot be independently established from the PDF alone.
