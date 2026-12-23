export interface WorkloadCostInput {
  monthlyRequests: number;
  inputTokensPerRequest: number;
  outputTokensPerRequest: number;
  inputUsdPerMillion: number;
  outputUsdPerMillion: number;
}

export interface WorkloadCostEstimate {
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  monthlyInputCostUsd: number;
  monthlyOutputCostUsd: number;
  monthlyTotalUsd: number;
  annualTotalUsd: number;
}

function safeNonNegative(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function calculateWorkloadCost(input: WorkloadCostInput): WorkloadCostEstimate {
  const monthlyRequests = safeNonNegative(input.monthlyRequests);
  const monthlyInputTokens = monthlyRequests * safeNonNegative(input.inputTokensPerRequest);
  const monthlyOutputTokens = monthlyRequests * safeNonNegative(input.outputTokensPerRequest);
  const monthlyInputCostUsd = (monthlyInputTokens / 1_000_000) * safeNonNegative(input.inputUsdPerMillion);
  const monthlyOutputCostUsd = (monthlyOutputTokens / 1_000_000) * safeNonNegative(input.outputUsdPerMillion);
  const monthlyTotalUsd = monthlyInputCostUsd + monthlyOutputCostUsd;

  return {
    monthlyInputTokens,
    monthlyOutputTokens,
    monthlyInputCostUsd,
    monthlyOutputCostUsd,
    monthlyTotalUsd,
    annualTotalUsd: monthlyTotalUsd * 12,
  };
}
