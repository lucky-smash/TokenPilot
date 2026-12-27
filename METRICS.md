# Product Metrics Plan

**Proposed instrumentation and thresholds; no product analytics are currently implemented and no values below are observed results.** The North Star should be **weekly qualified workload estimates completed**: a user enters one or more LLM workloads, receives a deterministic current-versus-optimized estimate, and sees the assumptions behind it. This is more useful than daily active users for an occasional planning tool. A completed estimate indicates that someone got through the core task, but it does not prove accuracy, savings realized, or customer value.

Three input metrics can explain changes in the North Star:

1. **Landing-to-calculator start rate:** how many landing visitors open `/app`.
2. **Calculator completion rate:** how many calculator starts produce a valid estimate with at least one workload.
3. **Recommendation engagement rate:** among completed estimates, how many users inspect an alternative or submit a report request. Report submissions are a separate event and should not be counted as proof that email was delivered.

The first instrumentation should be small and privacy-respecting: record aggregate route and completion events, plus a coarse error category. Do not log workload descriptions, email addresses, company names, API keys, IP addresses, or raw request bodies. Use a no-cost first-party approach only after checking its privacy behavior and deployment fit; until then, rely on voluntary tester feedback and mark counts as incomplete. Keep report storage and lead data separate from analytics.

Proposed first experiment thresholds are: if fewer than 30% of calculator starters complete an estimate after 30 qualified starts, investigate form clarity and missing-input friction; if fewer than 10% of completed estimates inspect a recommendation, review whether the result explanation is understandable; if more than 5% of starts encounter a repeated server error, stop outreach and fix reliability. These thresholds are hypotheses for deciding what to investigate, not current performance. Reassess them after the first real sample and after speaking with actual API payers. Do not optimize for DAU or publish funnel numbers before instrumentation and privacy review exist.
