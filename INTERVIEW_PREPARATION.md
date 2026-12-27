# Interview Preparation

Beginner-friendly questions and answers based on the current TokenPilot implementation. Answers describe the code and tests; they do not claim that every assignment requirement is complete.

## Project and cost basics

### Why did we choose Next.js App Router and TypeScript?

Next.js gives the app its page routing and a server-side API route in one project. TypeScript helps catch mistakes in workload data and API responses before they reach the calculator.

### Why should the cost engine be separate from the UI and LLM integration?

The cost engine must produce the same result for the same inputs, so it should use ordinary code and verified pricing data. The UI collects and displays values; Gemini only extracts possible values from plain English. Keeping these jobs separate makes it easier to test that AI output cannot change how costs are calculated.

### Why are input and output tokens priced separately?

Providers publish different prices for tokens sent to a model and tokens it generates. The estimate therefore calculates each part using its own rate, then adds them together.

## AI workload intake

### 1. What is the difference between structural and semantic validation?

Structural validation checks whether a response has the expected keys and value types. Semantic validation asks whether the response actually makes sense for the user’s description. In this feature, the server checks the response structure, classification, evidence quote, and workload-array rules. Gemini still makes the natural-language classification, so code cannot prove that the classification is semantically correct in every possible sentence.

### 2. Why are workload fields allowed to be `null`?

`null` means “the description did not provide this value.” It is different from zero. A real workload can be relevant even when its request count or token averages are unknown. Keeping those fields blank avoids inventing numbers; the user can fill them in before saving.

### 3. What does Gemini structured output do?

The request gives Gemini a schema describing the expected JSON keys and types. That makes the response easier to parse, but it does not guarantee that the information is true or relevant. TokenPilot parses and validates the returned JSON again on the server and in the browser.

### 4. What caused the unrelated-input bug?

The old prompt asked Gemini to extract workload facts but did not ask it to decide whether the input described an LLM/API workload. The schema required at least one workload, while the validator allowed every workload field to be `null`. Gemini invented a name for the weekend-hobbies sentence, and the correctly shaped object passed those checks.

### 5. How was the bug fixed?

The response now has a classification: `workload`, `unrelated`, or `unclear`, plus a short evidence quote and a workload array. The schema permits an empty array. Server code checks that the evidence is an exact, bounded excerpt from the submitted text and enforces the matching array rule: relevant workloads need one to ten rows; unrelated or unclear results need none. The UI shows a helpful message for unrelated or unclear input and keeps manual entry available.

### 6. How did regression testing check the fix?

Automated parser tests cover unrelated input, a relevant but incomplete workload, classification/array mismatches, malformed responses, and invalid evidence. Lakshit separately reported three browser scenarios passing: the unrelated weekend-hobbies input, the incomplete customer-support workload, and the ambiguous “I use AI sometimes” input. These are different kinds of evidence: code tests exercise the validator directly, while browser checks confirm observed UI behavior.

### 7. How does the app reduce AI hallucinations?

The prompt tells Gemini not to invent missing values. The server also restricts model IDs, task and quality choices, numeric ranges, share values, classification labels, evidence length, and workload counts. Unknown workload details stay `null`. These checks reduce errors, but a language model can still classify text incorrectly; the evidence check confirms that the quote came from the submitted text, not that the model’s interpretation is unquestionably right.

### 8. Why is human confirmation still necessary?

Extracted values are suggestions and may be incomplete or wrong. The user can edit them, must fill required fields, and must check the confirmation box before saving. This keeps the user responsible for accepted workload inputs and prevents an unreviewed AI draft from going straight into the deterministic calculation.

## Manual cost estimate

### How do request volume and token averages become a monthly estimate?

For each workload, the app multiplies requests per month by average input or output tokens per request, then divides by one million and multiplies by that token type’s price per million. Input and output costs are added for the baseline.

### Which costs can be missing from an early token-only estimate?

An estimate may omit provider-specific cache writes or storage, network and infrastructure charges, taxes, discounts, and any usage that the user did not enter. TokenPilot documents unsupported levers and assumptions instead of pretending those amounts are known.

## MVP-4 recommendations and result display

### How does the dashboard make recommendations without asking Gemini?

The workload goes to `calculateWorkloadOptimization`, which returns the current model, quality-qualified alternatives, costs, and savings. `recommendModel` in `src/lib/recommendation.ts` reads those results and applies simple rules: meet the selected task-fit tier first; among suitable alternatives, prefer the lower model-only estimate; otherwise keep the current model. This is ordinary TypeScript, so the same inputs give the same recommendation and no AI API call is made.

### What does a “quality tier” mean here?

The catalogue assigns each model a task-fit score from 1 to 3. The dashboard labels those scores Economy, Balanced, and High. They are planning labels based on the sources and judgment documented in `MODEL_TIERS.md`, not benchmark measurements or a promise that a model will perform well on a particular prompt.

### How does the savings chart avoid changing or counting the math twice?

The chart adds the existing `result.savings` values across workloads and draws one bar for each optimizer lever. It does not recalculate cost. The model-only alternative prices are shown separately from the combined provider and fictional Meterline estimates, so an alternative’s price is not presented as if cache, batch, routing, or the Meterline assumption were already included.

### How does the price-alert offer work?

When savings are low or the workload is already efficient, the button opens the lead form with `intent: "price_alert"`. A user must enter an email and consent before the server stores that intent. This records interest only; TokenPilot does not yet monitor provider prices or send later price-drop alerts.

## MVP-5 persistence, privacy, and abuse controls

### How does the report and lead save together?

The browser sends form fields and structured workloads to `/api/reports`. The server validates them, recalculates the report using the existing deterministic optimizer, and calls one PostgreSQL function that inserts the sanitized public snapshot and private lead row in one transaction. If one insert fails, the transaction fails as a whole. Live database behavior still needs an applied migration and configured Supabase project.

### Why are report data and lead details in separate tables?

The public report needs model names, workload volumes, and cost estimates. It does not need the email, company, role, or spend band. Keeping the public snapshot separate makes the report page fetch only fields intended for sharing. The link is public to anyone who has it, so users are told this and must consent before saving.

### How are rate limits shared between serverless instances?

The server HMAC-hashes the request IP with a private secret, then calls a PostgreSQL function. The function atomically increments a fixed-window counter, so concurrent requests update the same database row. Raw IP addresses are not stored. This is source-level behavior until Supabase is configured and the migration is applied; forwarded-IP trust also depends on the hosting platform's proxy headers.

### How does the daily $5 Gemini limit handle simultaneous calls?

Before making a Gemini request, the server reserves $0.50 in a shared UTC-day database counter. A conditional atomic update refuses a reservation when it would exceed $5. The reservation is not refunded after a timeout or provider error, which may stop requests earlier but cannot undercount usage under the documented model-size and price assumptions. Ten maximum reservations fit in one day.

### What does Resend's “accepted” status mean?

It means Resend accepted the API request; it does not prove that the email reached an inbox. If Resend is unconfigured or rejects the message, the app still reports the actual saved report link and says email was not accepted. No successful delivery is claimed without provider evidence.

### What remains outside the MVP-5 source implementation?

Supabase account setup, applying the migration, server-only credentials and HMAC secret, plus Resend key and sender-domain setup are still required. The code has not been verified against a live database or email provider. Supabase Free can pause after inactivity and has no automatic backups; free quotas are prototype-scale. The application does not enable paid billing or a paid fallback.


## MVP-6 public reports and sharing

### How does a report link get its preview image?

Each saved report gets a random UUID URL. The page's `generateMetadata` function loads the public snapshot and puts its estimated annual savings into the title and description. The `opengraph-image.tsx` route loads the same sanitized snapshot and renders a 1200×630 PNG using Next.js `ImageResponse`. The page also advertises that image in Open Graph and Twitter/X large-image metadata. No Gemini call or new dependency is needed.

### How do the share buttons work?

The report page has a copy-link button and links that open X and LinkedIn sharing dialogs with the public report URL. Those services fetch the page's metadata and image when generating a preview. Preview behavior must be checked with the deployed URL because crawlers cannot fetch localhost or an unconfigured report.

### Why is it safe to use report data in public metadata?

The page and image read `report_snapshots`, which stores only the public report fields. Email, company, role, and spend band are stored separately in the lead table. Metadata is built from the sanitized snapshot and does not query or include the lead row. A UUID link is still public to anyone who obtains it, so the form warns users before saving.

### What happens for a bad or missing report ID?

The page and image first require a UUID-shaped identifier. Invalid IDs and identifiers without a saved snapshot return a not-found response. A temporary database error shows an unavailable state on the report page. This code path still needs integration checks against a configured Supabase project.
