# TokenPilot working instructions

## Product and integrity

- Build TokenPilot to satisfy the Credex assignment in `REQUIREMENTS.md`; the PDF requirements take precedence.
- Use AI only where it helps (plain-English workload extraction). Keep pricing, cost calculations, and recommendations deterministic.
- Explain meaningful implementation choices in practical language so the owner can understand and defend the project.
- Never invent user/customer conversations, hours, reflections, sources, savings, verification results, or Git history. Mark assumptions and synthetic data clearly.
- Keep private data and secrets out of source control and the client bundle. Do not commit the supplied assignment PDF.
- Prioritize the required MVP and required documentation before bonus features. Do not spend money or push to GitHub without explicit authorization.

## Engineering

- Use TypeScript strict mode, Next.js App Router, accessible responsive UI, and small understandable modules.
- Keep the deterministic cost engine independent from UI and provider integrations.
- Validate all untrusted input, including LLM output, before using it.
- Add automated tests for core calculations and validation as features are implemented. Document real commands and results in `TESTS.md`.
- Run lint, type checking, tests, and build when relevant; only report checks actually run.
- Record meaningful, factual project state in `PROJECT_STATUS.md`; daily work and personal reflections require the owner's actual input.

## Session workflow

- At the start, inspect `PROJECT_STATUS.md`, current date/day, pending requirements, and Git status.
- After meaningful work, update relevant documentation and report what changed, how it works, verification results, blockers, and a small next step.
- Do not claim to send notifications outside an active session.
