# Project Status — Read This First Next Session

**Last updated:** 2026-12-22

**Current milestone:** Day 1 — initial setup and understanding checkpoint

**Assignment deadline:** stated as release date + 6 days, 11:59 PM IST. The PDF does not include the release date; verify it from the original assignment message.

## Start the next session here

1. Read this file, then `AGENTS.md` and the relevant part of `REQUIREMENTS.md`.
2. Check `git status --short --branch`. Current expected state: branch `main`, no commits yet, local files uncommitted, remote `origin` points to the supplied repository.
3. Ask Lakshit whether he visually reviewed the homepage, and collect only actual hours/reflections for `BUILD_LOG.md`.
4. Continue from **Next task** below. Do not assume the dev server is still running after a new session; start it with `npm run dev` if needed.

## What exists now

- Next.js 15 App Router project with TypeScript strict mode, Tailwind CSS, and ESLint.
- Initial homepage at `src/app/page.tsx`, styles in `src/app/globals.css`, metadata/shared HTML shell in `src/app/layout.tsx`.
- `.gitignore` protects `.env*`, dependencies, and generated output. The assignment PDF is not in the repository.
- Assignment requirements summarized from the complete eight-page PDF in `REQUIREMENTS.md`.
- Root-level documentation skeletons created for every assignment deliverable, plus `AGENTS.md` and this status file. Supplemental `INTERVIEW_PREP.md` is in `docs/`.
- No calculator, pricing data, cost engine, AI intake, database, email, shareable reports, automated tests, deployment, customer conversations, screenshots, or demo video yet.

## Latest verification (2026-12-22)

- `npm run lint` — passed.
- `npm run typecheck` — passed.
- `npm run build` — passed; homepage prerendered.
- Local HTTP smoke check — HTTP 200; expected homepage text present.
- npm audit — zero vulnerabilities after PostCSS 8.5.23 override (confirmed by successful `npm install` audit output).
- Browser visual review and Lighthouse — not performed.

## Git state

- Local branch: `main`.
- Remote `origin`: `https://github.com/lucky-smash/TokenPilot.git`.
- Local Git name is set to Lakshit Tyagi. Git email is not set yet.
- No commits and no pushes. Do not push without Lakshit’s explicit approval.
- Before the first commit, ask for the email to use or guide Lakshit to set it locally.

## Pending owner input

- Actual hours worked and personal learning/reflection for the Day 1 build-log entry. Do not invent either.
- Visual feedback after opening the homepage at `http://127.0.0.1:3000` (if the dev server is running).
- Original assignment release date, to resolve the exact deadline.
- Git email before creating a commit.

## Known setup note

Installed Node is 22.12. One audited-safe TypeScript ESLint dependency warns that it requests Node 22.13 or later; lint, typecheck, and build all pass on the installed version. An older engine-compatible version caused six audit advisories and was reverted. Revisit only if it causes a real problem or the Node version is updated.

## Next task

Finish the setup/understanding checkpoint: Lakshit reviews the homepage and explains the current route, shared layout, and why future cost math should be separate. Then plan the first manual calculator workload form from the assignment requirements before implementing it.
