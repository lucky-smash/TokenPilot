export const INITIAL_MODEL_PRICING = {
  provider: "OpenAI",
  model: "gpt-6.1-terra",
  mode: "Standard, short context (up to 272,000 input tokens)",
  inputUsdPerMillion: 1,
  outputUsdPerMillion: 5,
  sourceUrl: "https://developers.openai.com/api/docs/pricing",
  checkedOn: "2026-12-22",
} as const;
