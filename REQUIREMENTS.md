# Credex Assignment Requirements

Source: `Web Dev Assignment 2026 Credex.pdf` (8 pages), supplied at `/Users/admin/Downloads/Web Dev Assignment 2026 Credex.pdf`.

The PDF is authoritative. The company and service called Meterline are fictional, and the product we build should be a free LLM cost optimizer that also serves as a lead-generation asset. Do not represent Meterline as a real customer or claim real customer savings without evidence.

## Timeline and evaluation

- The brief says the deadline is the release date plus six days at **11:59 PM IST**; late submissions are not reviewed. The PDF does not state the release date. The pasted project brief says December 27, 2026, but this needs confirmation against the actual date the assignment was shared.
- Six dated build-log entries are required, including a day-off entry with zero hours and a reason.
- Git commits must span at least five distinct calendar days within the six-day window. Conventional Commit prefixes are preferred. Do not fabricate commits or hours.
- Rubric: entrepreneurial thinking 25, engineering skills 15, thinking 15, programming skills 15, AI judgment 10, cost engine quality 10, discipline and effort 10.
- Three genuine customer conversations are required; fabricated conversations are an instant rejection risk.

## Verified project status through Day 4 close (2026-12-25)

- Initial Next.js/TypeScript/Tailwind/ESLint setup and homepage exist. The calculator supports multiple manually editable workload lines with independent token assumptions and rates, plus a combined baseline estimate. MVP-1 and MVP-3 remain partial; model catalogue, required task/quality and optimization fields, persistence, and optimization levers are still missing. No product functionality was implemented on Day 4.
- Lint, TypeScript, and production build passed on 2026-12-23 and again after the dashboard restructure on 2026-12-24. Both `/` and `/app` returned HTTP 200. On 2026-12-25, Lakshit reported all checks in the consolidated dashboard checklist passed, including redesigned table/editor actions and mobile layout. No assignment automated test suite, deployment, Lighthouse review, or qualifying customer interview has been completed.
- Required assignment documentation files exist as skeletons only; they are not complete deliverables.
- Git requirement is only partially met: commits now span 2026-12-22, 2026-12-23, and 2026-12-24. Continue meaningful commits on at least two more distinct days to meet the five-day requirement.
- Exact deadline remains unverified because the release date is absent from the PDF.
- Day 1 pricing notes and a synthetic website-audit calculator scenario are present. Customer discovery: 3 contacts and 3 responses; one genuine 10-minute technical discussion occurred on Dec 25, and Lakshit reports receiving guidance about selecting models based on project requirements. Detailed responses remain pending; 0/3 fully documented qualifying interviews are complete. See the privacy-safe tracker in `CUSTOMER_CONVERSATIONS.md`; private WhatsApp evidence is not in the repository.
- Day 2 interactive learning covered LLM/API terminology, tokens, input/output, API calls, workloads, averages, token prices, synthetic data, and deterministic calculations. The source walkthrough and initial single-workload manual verification were completed on Day 3. Lakshit reported that the redesigned dashboard checklist passed on Day 4.

## MVP requirements

| ID | Requirement | Source | Status |
|---|---|---|---|
| MVP-1 | Workload input supports current models from OpenAI, Anthropic, Google/Gemini, Mistral, DeepSeek, and a hosted open-weight model provider. Include flagship, mid-tier, and smallest model for each. Multiple workload lines must capture provider/model, monthly requests, average input/output tokens, one of six task types (chat, classification/extraction, summarisation, code generation, RAG/Q&A, agentic/multi-step), quality requirement, repeated-prefix share, and batch-eligible request share. Persist form state across reloads. | PDF pp. 2–3 | In progress — multiple manual rows with per-row request/token/rate inputs and combined baseline totals are implemented; Lakshit reported the redesigned dashboard manual checklist passed on Dec 25. Provider catalogue, task/quality/optimization fields, and persistence remain missing |
| MVP-2 | Plain-English intake uses an LLM to produce structured workload lines. Validate output against a code schema, let the user review/edit inferred fields before calculating, mark inferred values, and gracefully fall back to manual entry on failure, timeout, or invalid output. Product must remain usable with AI off. Include full prompt(s) in `PROMPTS.md`. | PDF p. 3 | Not started |
| MVP-3 | Deterministic cost engine calculates current costs from published prices, quality-aware model downgrades, provider-realistic caching, batch pricing, routing (documented split and rationale), and Meterline committed-capacity simulation at an explicitly assumed flat 20% off list price. Explain lever order and avoid double counting; e.g. do not count cache savings on a model already replaced. Ground model tiers by task type in public benchmarks, leaderboards, or provider documentation. Every price needs an official source and check date. | PDF p. 3 | In progress — one-line baseline input/output calculation and one sourced preset exist; no optimization levers or recommendations yet |
| MVP-4 | Results show clear current/optimized monthly spend and annual savings, a per-line recommendation and reason, top three model options per line with price/quality/trade-off, and a chart of downgrade, caching, batch, and routing contributions. Savings above $1,000/month prominently surface Meterline; savings below $50/month or already-efficient setups are described honestly and offered a price-drop alert signup instead. | PDF pp. 3–4 | Not started |
| MVP-5 | Capture email after results, with optional company, role, and monthly spend band. Persist data in a real backend (Supabase, Firebase, Cloudflare D1, Neon, or Postgres); send transactional report email with report link. Protect lead and LLM endpoints with per-IP rate limits, maximum input length, and a hard daily LLM-key spend cap of $5; document cap behavior. | PDF p. 4 | Not started |
| MVP-6 | Each result has a unique public URL and rich share preview. Public report excludes email and company name while showing models, volumes, and savings. Generate dynamic Open Graph image with savings figure and Twitter/X card metadata. | PDF p. 4 | Not started |

## Engineering, quality, and deployment

- Frontend may use React, Next.js, Vue, Svelte, Solid, or vanilla; TypeScript is strongly preferred. Explain the choice in `ARCHITECTURE.md`. Website builders and prebuilt dashboard templates are prohibited.
- Lighthouse on deployed mobile URL: Performance >=85, Accessibility >=90, Best Practices >=90.
- Keep secrets out of repository and client bundle; all LLM calls must be server-side/serverless.
- Bonus features (live spot-check, CSV import, price alerts, embeddable widget, launch post) are explicitly after a working MVP.
- Minimum eight automated tests: at least five cost-engine tests including one demonstrating no double counting, and at least two LLM-output validation tests.
- `.github/workflows/ci.yml` must run lint, type-check, and tests on pushes to `main`; latest commit must have green checks.
- Deployment must be public and reachable on Vercel, Netlify, Cloudflare Pages, Render, Fly.io, or similar. Localhost screenshots do not count.

## Mandatory root documentation and submission

Submit one Google Form response. Missing any listed item means automatic rejection. Required items: public GitHub repository URL; live deployed URL; all following root-level Markdown files; and the evidence asked for in README.

| File | Required contents |
|---|---|
| `README.md` | 2–3 sentence product/user summary; 3+ screenshots and demo video link; install/run/deploy quick start and environment variables; five trade-offs in a Decisions section; deployed URL. |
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
