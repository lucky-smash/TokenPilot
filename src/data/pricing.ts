export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "together";

export type WorkloadTask =
  | "chat"
  | "classification"
  | "summarization"
  | "code"
  | "rag"
  | "agentic";

export type QualityRequirement = "high" | "balanced" | "economy";
export type QualityScore = 1 | 2 | 3;

export interface ModelPricing {
  id: string;
  provider: ProviderId;
  name: string;
  inputUsdPerMillion: number;
  outputUsdPerMillion: number;
  cachedInputUsdPerMillion: number | null;
  cacheWriteUsdPerMillion: number | null;
  cacheStorageUsdPerMillionHours: number | null;
  batchDiscount: number | null;
  /** Some published rates change when an individual prompt crosses a threshold. */
  longContext?: {
    thresholdInputTokens: number;
    inputUsdPerMillion: number;
    outputUsdPerMillion: number;
    cachedInputUsdPerMillion: number | null;
  };
  taskScores: Readonly<Record<WorkloadTask, QualityScore>>;
  sourceUrl: string;
  checkedOn: string;
}

const checkedOn = "2026-12-26";
const providerSources = {
  openai: "https://developers.openai.com/api/docs/pricing",
  anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
  google: "https://ai.google.dev/gemini-api/docs/pricing",
  mistral: "https://docs.mistral.ai/inference/pricing",
  deepseek: "https://api-docs.deepseek.com/quick_start/pricing/",
  together: "https://docs.together.ai/docs/serverless/models",
} satisfies Record<ProviderId, string>;

const frontier: Readonly<Record<WorkloadTask, QualityScore>> = {
  chat: 3,
  classification: 3,
  summarization: 3,
  code: 3,
  rag: 3,
  agentic: 3,
};

const balanced: Readonly<Record<WorkloadTask, QualityScore>> = {
  chat: 2,
  classification: 2,
  summarization: 2,
  code: 2,
  rag: 2,
  agentic: 2,
};

const economy: Readonly<Record<WorkloadTask, QualityScore>> = {
  chat: 1,
  classification: 1,
  summarization: 1,
  code: 1,
  rag: 1,
  agentic: 1,
};

const lightTaskFit: Readonly<Record<WorkloadTask, QualityScore>> = {
  chat: 1,
  classification: 2,
  summarization: 2,
  code: 1,
  rag: 1,
  agentic: 1,
};

function model(
  id: string,
  provider: ProviderId,
  name: string,
  inputUsdPerMillion: number,
  outputUsdPerMillion: number,
  cachedInputUsdPerMillion: number | null,
  cacheWriteUsdPerMillion: number | null,
  batchDiscount: number | null,
  taskScores: Readonly<Record<WorkloadTask, QualityScore>>,
  longContext?: ModelPricing["longContext"],
  cacheStorageUsdPerMillionHours: number | null = null,
): ModelPricing {
  return {
    id,
    provider,
    name,
    inputUsdPerMillion,
    outputUsdPerMillion,
    cachedInputUsdPerMillion,
    cacheWriteUsdPerMillion,
    cacheStorageUsdPerMillionHours,
    batchDiscount,
    taskScores,
    ...(longContext ? { longContext } : {}),
    sourceUrl: providerSources[provider],
    checkedOn,
  };
}

/** Public standard-tier prices, USD per million tokens, checked 2026-12-26. */
export const MODEL_PRICING = [
  model("gpt-6.3-astra", "openai", "GPT-6.3 Astra", 8, 40, 0.4, 10, 0.5, frontier),
  model("gpt-6.2-sol", "openai", "GPT-6.2 Sol", 2, 10, 0.1, 2.5, 0.5, balanced),
  model("gpt-6.1-terra", "openai", "GPT-6.1 Terra", 1, 5, 0.05, 1.25, 0.5, balanced),
  model("gpt-6-luna", "openai", "GPT-6 Luna", 0.1, 0.5, 0.01, 0.125, 0.5, economy),

  model("claude-opus-5-6", "anthropic", "Claude Opus 5.6", 4, 20, 0.2, 5, 0.5, frontier),
  model("claude-sonnet-5-6", "anthropic", "Claude Sonnet 5.6", 2, 10, 0.1, 2.5, 0.5, balanced),
  model(
    "claude-haiku-5-5",
    "anthropic",
    "Claude Haiku 5.5",
    0.1,
    0.5,
    0.01,
    0.125,
    0.5,
    lightTaskFit,
    { thresholdInputTokens: 100_000, inputUsdPerMillion: 0.5, outputUsdPerMillion: 2.5, cachedInputUsdPerMillion: 0.05 },
  ),

  model("gemini-4-carbon", "google", "Gemini Carbon", 4, 20, 0.2, null, 0.5, frontier),
  model("gemini-helium", "google", "Gemini Helium", 1.5, 7.5, 0.075, null, 0.5, balanced),
  model("gemini-3.5-flash-lite", "google", "Gemini 3.5 Flash-Lite", 0.3, 2.5, 0.03, null, 0.5, lightTaskFit, undefined, 1),

  model("mistral-large-4", "mistral", "Mistral Large 4", 0.7, 2.1, 0.07, null, 0.5, frontier),
  model("mistral-small-4", "mistral", "Mistral Small 4", 0.15, 0.6, 0.015, null, 0.5, balanced),
  model("ministral-3-3b", "mistral", "Ministral 3 3B", 0.1, 0.1, 0.01, null, 0.5, economy),

  // DeepSeek's current direct API catalogue exposes two distinct model IDs.
  // Its smaller tier remains unavailable; do not treat retired aliases as models.
  model("deepseek-v4-pro", "deepseek", "DeepSeek V4 Pro", 1.32, 3.96, 0.044, null, null, frontier),
  model("deepseek-flash", "deepseek", "DeepSeek V4.1 Flash", 0.3, 1.2, 0.006, null, null, balanced),

  model("meta-models/Muse-Spark-Open-816B-A42B", "together", "Muse Spark Open 816B A42B", 1.25, 4.25, 0.15, null, null, frontier),
  model("zai-org/GLM-5.3", "together", "GLM-5.3", 1.26, 3.96, 0.234, null, null, balanced),
  model("zai-org/GLM-5.3-Flash", "together", "GLM-5.3 Flash", 0.15, 0.5, 0.03, null, null, economy),
  model("Qwen/Qwen3.5-9B", "together", "Qwen3.5 9B", 0.17, 0.25, null, null, null, economy),
] as const satisfies readonly ModelPricing[];

export const INITIAL_MODEL_PRICING = MODEL_PRICING.find((item) => item.id === "gpt-6.1-terra")!;

export const QUALITY_SCORE_FLOOR: Readonly<Record<QualityRequirement, QualityScore>> = {
  high: 3,
  balanced: 2,
  economy: 1,
};

export const TASK_LABELS: Readonly<Record<WorkloadTask, string>> = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarization: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

export const PROVIDER_LABELS: Readonly<Record<ProviderId, string>> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google Gemini",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  together: "Together AI (hosted open-weight)",
};
