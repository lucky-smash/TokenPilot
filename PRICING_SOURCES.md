# Pricing Sources

All amounts below are USD per one million text tokens. Prices were checked against official provider pages on **2026-12-26**. The engine uses standard public API rates. It excludes taxes, account credits, regional uplifts, tool fees, and private contracts. DeepSeek's peak rate is used so the estimate does not assume requests can be scheduled off-peak.

## Model rates

| Provider | API model | Input | Output | Cached input | Cache write / storage information | Source |
|---|---|---:|---:|---:|---|---|
| OpenAI | `gpt-6.3-astra` | $8.00 | $40.00 | $0.40 | 30-minute write $10.00; 12-hour write $20.00 | [API pricing](https://developers.openai.com/api/docs/pricing), [model page](https://developers.openai.com/api/docs/models/gpt-6.3-astra) |
| OpenAI | `gpt-6.2-sol` | $2.00 | $10.00 | $0.10 | 30-minute write $2.50; 12-hour write $5.00 | [API pricing](https://developers.openai.com/api/docs/pricing), [model page](https://developers.openai.com/api/docs/models/gpt-6.2-sol) |
| OpenAI | `gpt-6.1-terra` | $1.00 | $5.00 | $0.05 | 30-minute write $1.25; 12-hour write $2.50 | [API pricing](https://developers.openai.com/api/docs/pricing) |
| OpenAI | `gpt-6-luna` | $0.10 | $0.50 | $0.01 | 30-minute write $0.125; 12-hour write $0.25 | [API pricing](https://developers.openai.com/api/docs/pricing), [model page](https://developers.openai.com/api/docs/models/gpt-6-luna) |
| Anthropic | Claude Opus 5.6 | $4.00 | $20.00 | $0.20 | 5-minute write $5.00; 1-hour write $8.00 | [Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing) |
| Anthropic | Claude Sonnet 5.6 | $2.00 | $10.00 | $0.10 | 5-minute write $2.50; 1-hour write $4.00 | [Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing) |
| Anthropic | Claude Haiku 5.5, prompt ≤100k | $0.10 | $0.50 | $0.01 | 5-minute write $0.125; 1-hour write $0.20 | [Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing) |
| Anthropic | Claude Haiku 5.5, prompt >100k | $0.50 | $2.50 | $0.05 | 5-minute write $0.625; 1-hour write $1.00 | [Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing) |
| Google | `gemini-4-carbon` | $4.00 | $20.00 | $0.20 | Implicit cache; no separate storage charge in the listed token rate | [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing), [caching docs](https://ai.google.dev/gemini-api/docs/caching) |
| Google | `gemini-helium` | $1.50 | $7.50 | $0.075 | Implicit cache; no separate storage charge in the listed token rate | [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing), [caching docs](https://ai.google.dev/gemini-api/docs/caching) |
| Google | `gemini-3.5-flash-lite` | $0.30 | $2.50 | $0.03 | Explicit cache storage is $1.00 per million cached tokens per hour; excluded from engine savings because retention duration is not an input | [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing) |
| Mistral | Mistral Large 4 | $0.70 | $2.10 | $0.07 | Pricing page supplies cached input rate; no separate write fee listed | [Mistral API pricing](https://docs.mistral.ai/inference/pricing), [caching docs](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching) |
| Mistral | Mistral Small 4 | $0.15 | $0.60 | $0.015 | Pricing page supplies cached input rate; no separate write fee listed | [Mistral API pricing](https://docs.mistral.ai/inference/pricing), [model selection](https://docs.mistral.ai/inference/model-selection) |
| Mistral | Ministral 3 3B | $0.10 | $0.10 | $0.01 | Pricing page supplies cached input rate; no separate write fee listed | [Mistral API pricing](https://docs.mistral.ai/inference/pricing) |
| DeepSeek | `deepseek-v4-pro` (peak) | $1.32 | $3.96 | $0.044 | Cache hits are priced separately from misses; the listed value is the peak cache-hit rate | [Models and pricing](https://api-docs.deepseek.com/quick_start/pricing/), [cache guide](https://api-docs.deepseek.com/guides/kv_cache/) |
| DeepSeek | `deepseek-flash` (peak) | $0.30 | $1.20 | $0.006 | Cache hits are priced separately from misses; the listed value is the peak cache-hit rate | [Models and pricing](https://api-docs.deepseek.com/quick_start/pricing/), [cache guide](https://api-docs.deepseek.com/guides/kv_cache/) |
| Together AI | `meta-models/Muse-Spark-Open-816B-A42B` | $1.25 | $4.25 | $0.15 | Serverless cache writes have no separate charge | [Serverless models](https://docs.together.ai/docs/serverless/models), [prompt caching](https://docs.together.ai/docs/inference/chat/prompt-caching) |
| Together AI | `zai-org/GLM-5.3` | $1.26 | $3.96 | $0.234 | Serverless cache writes have no separate charge | [Serverless models](https://docs.together.ai/docs/serverless/models), [prompt caching](https://docs.together.ai/docs/inference/chat/prompt-caching) |
| Together AI | `zai-org/GLM-5.3-Flash` | $0.15 | $0.50 | $0.03 | Serverless cache writes have no separate charge | [Serverless models](https://docs.together.ai/docs/serverless/models), [prompt caching](https://docs.together.ai/docs/inference/chat/prompt-caching) |
| Together AI | `Qwen/Qwen3.5-9B` | $0.17 | $0.25 | Not listed | No cached-input discount listed for this model | [Serverless models](https://docs.together.ai/docs/serverless/models) |

## Batch and caching capabilities used by the engine

- **OpenAI:** the pricing page lists batch rates at 50% of standard rates. Prompt-cache read and write rates are separate. The estimate uses cached reads only; it excludes write costs because prefix creation/refresh frequency is not part of the workload input. [Batch guide](https://developers.openai.com/api/docs/guides/batch)
- **Anthropic:** Batch API input/output prices are 50% of standard. Prompt-cache writes and reads have separate prices. The estimate uses warm-cache reads and excludes writes. [Batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing), [prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- **Google:** Batch API is documented at 50% of standard token cost. Carbon and Helium use implicit caching. Flash-Lite's explicit cache storage is not modeled because retention hours are not collected. [Batch API](https://ai.google.dev/gemini-api/docs/batch-api), [context caching](https://ai.google.dev/gemini-api/docs/caching)
- **Mistral:** official FAQ says Batch API requests get 50% off. Prompt caching is automatic for matching prompt prefixes and uses the published cached-input rate. [FAQ](https://docs.mistral.ai/resources/faq), [prompt caching](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching)
- **DeepSeek:** automatic context caching has distinct peak/off-peak cache-hit rates. The current direct API docs do not document a discounted batch API, so no batch discount is applied. [Cache guide](https://api-docs.deepseek.com/guides/kv_cache/), [pricing](https://api-docs.deepseek.com/quick_start/pricing/)
- **Together AI:** serverless prompt caching and its cached-input rates are documented. Batch API supports serverless models, but the discount is stated for “most” models rather than guaranteed for each selected model; this catalogue leaves Together batch discounts unsupported until model-specific rates are verified. [Prompt caching](https://docs.together.ai/docs/inference/chat/prompt-caching), [batch changelog](https://docs.together.ai/docs/changelog)

The engine treats cache and batch shares as separate request groups because their overlap is not collected. This avoids stacking savings without data. Warm-cache savings also exclude provider write/refresh costs where applicable. DeepSeek uses peak prices; its off-peak rates are lower and time-dependent.

## Free-tier service evaluation — 2026-12-27

These limits were checked against official provider pages on 2026-12-27. They are service limits, not model prices in the table above, and can change.

| Service | Verified free allowance and setup | Project decision | Official source |
|---|---|---|---|
| Supabase | Free plan listed at $0, with 500 MB database size, 50,000 monthly active users, 5 GB egress and 5 GB cached egress, and up to two active free projects. Free projects may pause after a week of inactivity; Free does not include automatic backups. | Selected for PostgreSQL persistence and shared atomic RPCs. Requires creating a Free project, applying the repository migration, and configuring the project URL plus a server-only Supabase Secret API key. | [Supabase pricing](https://supabase.com/pricing), [free project pausing](https://supabase.com/docs/guides/platform/free-project-pausing), [backups](https://supabase.com/docs/guides/platform/backups) |
| Resend | Free plan listed at $0, 3,000 emails/month, 100 emails/day, and up to three domains. Sending to arbitrary recipients requires a verified domain; the onboarding sender is restricted to the account owner's address. | Selected for transactional report email. Requires an API key and sender identity; owner must verify a domain before sending reports to other addresses. | [Resend pricing](https://resend.com/pricing), [domain verification](https://resend.com/docs/dashboard/domains/introduction), [onboarding sender restriction](https://resend.com/docs/guides/neon-integration) |

No paid plan, paid fallback, or billing enablement is part of this implementation. Free-tier quotas and account-level eligibility still require owner setup and verification.

## Availability and email testing note — 2026-12-28

DeepSeek's official [Models & Pricing](https://api-docs.deepseek.com/quick_start/pricing/) page and [List Models API](https://api-docs.deepseek.com/api/list-models/) were rechecked on 2026-12-28. The supported distinct direct API model IDs remain `deepseek-flash` and `deepseek-v4-pro`; retired Flash aliases are not additional current models. The assignment's third DeepSeek tier remains unavailable, so no fictional catalogue entry was added.

Resend's official [onboarding sender documentation](https://resend.com/docs/guides/neon-integration) says the `onboarding@resend.dev` sender is restricted to the account owner's address. This allows a limited self-test after rotating any exposed API key; it does not remove the verified-domain requirement for delivery to other recipients. No Resend call or successful email delivery is recorded in this submission.
