# Model Tiers

Checked against provider documentation on **2026-12-26**. This catalogue is a planning aid, not an independent quality benchmark. Provider descriptions establish intended positioning or task examples; they do not establish that one provider's model is equivalent to another's. Where the source does not compare models by task, the score is explicitly an engineering placement based on provider positioning and public model size/price. There are no public benchmark scores in this file.

## Score meaning

- **3 — high:** provider-positioned flagship or strongest documented general model. Eligible for a high quality requirement.
- **2 — balanced:** provider-positioned general/mid-tier model. Eligible for balanced and economy requirements.
- **1 — economy:** small, lightweight, or lowest-cost tier in this catalogue. Eligible for economy only.
- **Task-specific exception:** Claude Haiku 5.5 and Gemini 3.5 Flash-Lite receive 2 for classification/extraction and summarisation because their provider documentation specifically describes lightweight classification, extraction, or summarisation-like processing. Other task placements remain 1. This is a task-fit hint, not a claim that they outperform other models.

The engine uses the same tier score across chat, classification/extraction, summarisation, code generation, RAG/Q&A, and agentic/multi-step unless the task-specific exception above applies. Public provider pages do not supply comparable, current results for every model/task pair, so assigning finer-grained rankings would imply evidence we do not have. The routing split is an assumed user-editable share, not a benchmark-derived probability.

## Placement matrix

The columns follow the six workload task types. `H`, `B`, and `E` mean high (3), balanced (2), and economy (1), respectively. Every row names the provider material used to place it. Prices are in `PRICING_SOURCES.md`.

| Provider / model | Chat | Classification / extraction | Summarisation | Code | RAG / Q&A | Agentic / multi-step | Placement evidence and judgment |
|---|---:|---:|---:|---:|---:|---:|---|
| OpenAI GPT-6.3 Astra | H | H | H | H | H | H | Provider calls it flagship and positions it for hardest projects; extending that general positioning to each task is judgment. [Model page](https://developers.openai.com/api/docs/models/gpt-6.3-astra) |
| OpenAI GPT-6.2 Sol | B | B | B | B | B | B | Provider calls it a go-to everyday model across coding and agents; mid-tier relative to Astra is catalogue judgment. [Models](https://developers.openai.com/api/docs/models) |
| OpenAI GPT-6.1 Terra | B | B | B | B | B | B | Price/position within the current family supports a mid-tier placement; task-level evidence is not published here. [Pricing](https://developers.openai.com/api/docs/pricing) |
| OpenAI GPT-6 Luna | E | E | E | E | E | E | Provider describes it as an efficient model for focused, high-volume work; smallest-tier placement is catalogue judgment. [Model page](https://developers.openai.com/api/docs/models/gpt-6-luna) |
| Anthropic Claude Opus 5.6 | H | H | H | H | H | H | Provider positions Opus for complex coding and knowledge work; other task cells extend flagship positioning by judgment. [Models overview](https://platform.claude.com/docs/en/about-claude/models/overview) |
| Anthropic Claude Sonnet 5.6 | B | B | B | B | B | B | Provider positions Sonnet as a balance of intelligence and speed; mid-tier relative to Opus is catalogue judgment. [Models overview](https://platform.claude.com/docs/en/about-claude/models/overview) |
| Anthropic Claude Haiku 5.5 | E | B | B | E | E | E | Provider describes fast, efficient use including classification, extraction, and routing; the score-2 cells are a limited task-fit hint. [Models overview](https://platform.claude.com/docs/en/about-claude/models/overview) |
| Google Gemini Carbon | H | H | H | H | H | H | Provider positions it for complex reasoning, software/science, and agents; remaining task cells extend flagship positioning by judgment. [Gemini models](https://ai.google.dev/gemini-api/docs/models) |
| Google Gemini Helium | B | B | B | B | B | B | Provider describes intelligence/efficiency for high-volume work; mid-tier relative to Carbon is catalogue judgment. [Gemini models](https://ai.google.dev/gemini-api/docs/models) |
| Google Gemini 3.5 Flash-Lite | E | B | B | E | E | E | Provider positions Flash-Lite for cost-efficient high-volume tasks including simple processing; classification/summarisation score-2 cells are a task-fit hint. [Gemini models](https://ai.google.dev/gemini-api/docs/models) |
| Mistral Large 4 | H | H | H | H | H | H | Provider describes Large as its most capable model for agentic coding/cybersecurity; other task cells extend flagship placement by judgment. [Model selection](https://docs.mistral.ai/inference/model-selection) |
| Mistral Small 4 | B | B | B | B | B | B | Provider describes Small as supporting instruct, reasoning, and coding use; mid-tier placement follows family role/price. [Model selection](https://docs.mistral.ai/inference/model-selection) |
| Mistral Ministral 3 3B | E | E | E | E | E | E | The 3B family member is the smallest priced Mistral entry in this catalogue; tier placement is based on published family/size, not a cross-task benchmark. [Mistral pricing](https://docs.mistral.ai/inference/pricing) |
| DeepSeek V4 Pro | H | H | H | H | H | H | Highest-capability/price direct model in the current listed catalogue; task placements are engineering judgment because comparable task scores are not provided. [Models and pricing](https://api-docs.deepseek.com/quick_start/pricing/) |
| DeepSeek V4.1 Flash | B | B | B | B | B | B | Lower-cost Flash tier relative to Pro; task placements are engineering judgment. Only two distinct current direct API model IDs were verified, so a smallest third tier is unavailable. [Models and pricing](https://api-docs.deepseek.com/quick_start/pricing/) |
| Together Muse Spark Open 816B A42B | H | H | H | H | H | H | Placed as the largest/flagship catalogue entry based on the hosted model listing; this is a catalogue judgment, not evidence of task superiority. [Serverless model catalogue](https://docs.together.ai/docs/serverless/models) |
| Together GLM-5.3 | B | B | B | B | B | B | Mid-priced hosted family placement; provider listings do not establish cross-task comparative quality. [Serverless model catalogue](https://docs.together.ai/docs/serverless/models) |
| Together GLM-5.3 Flash | E | E | E | E | E | E | Lower-priced Flash variant placement; no task-specific quality claim is inferred from price. [Serverless model catalogue](https://docs.together.ai/docs/serverless/models) |
| Together Qwen3.5 9B | E | E | E | E | E | E | 9B hosted entry is the smaller priced Qwen option included here; scores are engineering placement, not benchmark results. [Serverless model catalogue](https://docs.together.ai/docs/serverless/models) |

## Limits and unsupported comparisons

- Scores are ordinal filters, not probabilities or measured output-quality values. A model passing a selected floor is not guaranteed to meet a user's quality needs.
- No public, apples-to-apples leaderboard evidence was verified for every catalogue model across the six tasks. The feature therefore does not claim benchmark-based rank ordering.
- The DeepSeek catalogue has two verified distinct current direct API models, not three. A third smallest model is not invented or represented by an alias.
- Hosted Together models are priced/capability-listed by Together AI; this is separate from claiming that the underlying weights are available through the original model publisher's API.
