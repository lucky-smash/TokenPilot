# Build Log

Entries must reflect actual work and owner-provided hours. Do not fill in personal reflections or hours on the owner's behalf.

## Day 1 — 2026-12-22

**Hours worked:** 3

**Shipped today:** Read the assignment and created `REQUIREMENTS.md`; initialized the Next.js/TypeScript/Tailwind/ESLint app and homepage; added the manual single-workload token calculator, a synthetic website-audit example, the token-pricing formula note, and an unsent customer-discovery guide. Created documentation skeletons and pushed the initial project commit. Lint, typecheck, and production build passed. The calculator has not yet been manually tested.

**Learned:** Lakshit focused on understanding the assignment and the business purpose of an LLM cost optimizer, initialized the repository/project with AI assistance, explored PostgreSQL vs Supabase, learned Git author configuration, and established a structured AI-assisted workflow. He has not yet fully reviewed the calculator implementation and plans to do so tomorrow.

**Stuck on:** Lakshit initially found the assignment overwhelming because it combines development, customer research, documentation, and business strategy; breaking it into milestones helped. Git author email configuration was a blocker during the first push. Codex started implementation before Lakshit had understood the feature, so the permanent workflow now requires explanation and explicit approval before meaningful feature edits. A TypeScript literal-inference issue in editable price state was also found and fixed during verification.

**Tomorrow:** Understand and manually test the calculator before implementing any further feature. Start genuine customer outreach when Lakshit is ready; no outreach has been sent yet.

## Day 2 — 2026-12-23

**Hours worked:** 2

**Shipped today:** No new application feature was implemented today. Reviewed the existing single-workload calculator in the browser, updated project handover documentation, ran lint, typecheck, and production build (all passed), and pushed the reviewed project changes in today's commit. The calculator originated on Day 1 and still needs its complete code walkthrough and systematic manual verification.

**Learned:** Lakshit focused on understanding the existing calculator and LLM API pricing fundamentals: API requests, input/output tokens, per-million-token rates, synthetic data, and deterministic calculations. In practice, he identified 5,000 input and 1,000 output tokens per request, one request per page for 10,000 pages, and a 5,000-token average from 4,000, 5,000, and 6,000. He changed workload and price values in the browser and observed the monthly estimate change. The full TypeScript walkthrough and formal manual testing remain incomplete.

**Stuck on:** Lakshit found the AI-generated calculator difficult to understand because it was implemented before he understood the underlying concepts. He asked for the terminology and business logic to be taught before further development. Starting late limited available development time, so he prioritized learning and preserving progress over rushing into more features. The interactive code walkthrough was paused for the pre-midnight commit; the calculator remains not fully understood, and formal default/reset/zero/changed-input checks are pending.

**Tomorrow:** Resume from deterministic calculations, complete the calculator code walkthrough, manually verify it, and only then propose the next assignment requirement for explicit approval. If time permits, continue toward multiple workloads, a broader pricing catalogue, optimization logic, and genuine customer outreach.

## Day 3 — 2026-12-24

**Hours worked:** 1.5

**Shipped today:** Continued the calculator walkthrough and manually verified the original single-workload behavior in the browser. Lakshit observed the expected $100/month baseline, $200/month after doubling requests, $0/month at zero requests, $150/month after changing the output rate, and $100/month after reset. Implemented approved multi-workload rows with per-row inputs/rates and an aggregate estimate; Lakshit confirmed the expected $100/$200/$300/$100 totals, last-row protection, and reset in the browser. Then separated the public landing page at `/` from the `/app` dashboard, added monthly/annualized/workload summary cards, and moved workload management into a compact table with an add/edit form. Lint, typecheck, production build, and HTTP 200 checks for both routes passed. Manual checks of the restructured table/editor are pending. Initiated customer discovery by contacting three former SolutionBowl colleagues individually via WhatsApp: one asked to connect on Dec 25 (time not confirmed), one said he was busy and would reply soon, and one has not responded yet. There are 2 responses and 0 completed qualifying interviews. No customer usage, spend, or product insight has been established.

**Learned:** This was Lakshit's first experience contacting industry professionals for customer research on a product he is building. He contacted three former SolutionBowl colleagues and received two responses, learning how to begin discovery while the product is still under development. Technically, he explored how workload costs are calculated and combined, changed inputs manually, and compared results with expected calculations.

**Stuck on:** Lakshit still finds parts of the implementation and calculation logic difficult to understand. Most coding was AI-assisted; he directed the work, reviewed the output, and tested functionality, and wants to strengthen his understanding of the implementation. Coordinating customer conversations also depends on other people's availability.

**Tomorrow:** Connect with the CTO if available (no time is confirmed), continue customer research, verify the redesigned dashboard, expand the pricing catalogue, prioritize the core cost optimization engine, and improve understanding of the calculation logic while progressing with remaining assignment requirements.

## Day 4 — 2026-12-25

**Hours worked:** 0.75

**Shipped today:** No new product functionality was implemented. Lakshit conducted a genuine 10-minute technical discussion with Contact A, the CTO at SolutionBowl, and received guidance about selecting models based on project requirements. Customer discovery questions were prepared and shared with three relevant professionals; detailed responses remain pending. Lakshit reported that the consolidated manual checklist for the redesigned dashboard passed. He reviewed the proposed pricing catalogue and deterministic cost optimization engine direction. No fully documented qualifying customer interviews have been completed.

**Learned:** Lakshit learned that model selection depends on project requirements, not pricing alone. The discussion with the CTO reinforced the value of seeking practical industry insights before making technical decisions.

**Stuck on:** Lakshit found some of the technical guidance difficult to understand fully. Coordinating customer conversations and obtaining detailed responses remain challenging. No new feature implementation was completed today.

**Tomorrow:** Continue customer discovery when pending responses arrive. Resume the pricing catalogue and deterministic optimization engine proposal; confirm approval before application-code implementation. Keep model pricing sourced and dated, test savings math, and prevent double-counting.

## Day 5 — 2026-12-26

**Hours worked:** 3

**Shipped today:** Implemented the sourced provider catalogue, documented task-fit tiers, deterministic cost optimization, browser-local workload persistence and dashboard results, and automated tests. Lint, typecheck, all 11 tests, production build, and the reported manual workload scenarios passed. Detailed manual results and screenshot availability are recorded in `TESTS.md`. One relevant batch screenshot was found; six other reported screenshot files were not located. DeepSeek has only two verified current direct API model IDs, so its third tier remains unavailable. AI assisted development guidance, testing instructions, and documentation; Lakshit personally changed workload inputs, ran manual scenarios, reviewed results, and checked calculations with guidance.

**Learned:** Lakshit learned how model routing, prompt caching, and batch processing affect LLM API costs; how to test individual optimization features by changing inputs and checking savings; the difference between manual and automated testing; and why edge cases such as zero requests and disabled levers matter. He is becoming more comfortable validating application behavior instead of relying entirely on AI-generated code, while recognizing that he still needs to improve independent debugging and understanding of the calculations.

**Stuck on:** During batch testing, Lakshit initially forgot to set the routing percentage to zero. He corrected the input and repeated the test to isolate batch savings. Improving independent debugging and understanding of the underlying calculation logic remains a challenge.

**Tomorrow:** Implement AI-powered intake and complete the remaining mandatory assignment requirements.

## Day 6 — 2026-12-27

**Hours worked:** 6

**Shipped today:** The AI intake could accept unrelated personal text as a workload. After Lakshit inspected the nullable-field validator and identified the structural-validation gap, Codex implemented workload/unrelated/unclear classification, source-evidence validation, consistent workload-array checks, user feedback, and automated regression tests. Lakshit manually reported passing browser results for unrelated, relevant-but-incomplete, and ambiguous descriptions. Codex then implemented MVP-4's deterministic result explanations, alternatives, savings contribution chart, Meterline scenario, and connected price-alert lead form. MVP-5 source includes lead validation, atomic Supabase-backed report and lead storage, shared per-IP rate limits, conservative daily LLM budget reservations, sanitized report URLs, and Resend email handling. MVP-6 source adds a dynamic savings preview image, social metadata, and sharing controls. On 2026-12-27, Lakshit manually verified a report was generated, opened, and remained available after browser refresh; repeated submissions later showed the shared report limit. Resend delivery remains unavailable for arbitrary recipients until a verified sender domain is available. Codex added `.github/workflows/ci.yml` and completed honest submission documentation. On 2026-12-28, Codex verified the production landing and planner routes, captured two production screenshots, ran mobile Lighthouse, and recorded that production report lookup still needs valid Supabase environment configuration. No paid service fallback was introduced. Six hours are owner-confirmed; personal reflection remains pending owner input.

**Learned:** Pending owner input (not finalized)

**Stuck on:** Pending owner input (not finalized)

**Tomorrow:** Pending owner input; submission work is still in progress.

**Cumulative hours reported across all six days:** 16.25
