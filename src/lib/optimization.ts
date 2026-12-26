import {
  MODEL_PRICING,
  QUALITY_SCORE_FLOOR,
  type ModelPricing,
  type QualityRequirement,
  type WorkloadTask,
} from "../data/pricing.ts";
import type { Workload } from "./workload.ts";

const MILLION = 1_000_000;
const METERLINE_DISCOUNT = 0.2;

export interface LeverSavings {
  modelDowngrade: number;
  routing: number;
  caching: number;
  batching: number;
  meterline: number;
}

export interface ModelAlternative {
  modelId: string;
  name: string;
  provider: string;
  qualityScore: number;
  monthlyCostUsd: number;
  inputUsdPerMillion: number;
  outputUsdPerMillion: number;
}

export interface WorkloadOptimization {
  currentModel: ModelAlternative;
  alternatives: ModelAlternative[];
  currentMonthlyUsd: number;
  currentAnnualUsd: number;
  providerOptimizedMonthlyUsd: number;
  providerOptimizedAnnualUsd: number;
  meterlineSimulatedMonthlyUsd: number;
  meterlineSimulatedAnnualUsd: number;
  monthlySavingsUsd: number;
  annualSavingsUsd: number;
  savings: LeverSavings;
  warnings: string[];
}

function safeNonNegative(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function safeShare(value: number): number {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}

function ratesFor(model: ModelPricing, inputTokens: number) {
  if (model.longContext && inputTokens > model.longContext.thresholdInputTokens) {
    return model.longContext;
  }
  return model;
}

function monthlyBaseCost(workload: Workload, model: ModelPricing): number {
  const requests = safeNonNegative(workload.requests);
  const inputTokens = safeNonNegative(workload.inputTokens);
  const outputTokens = safeNonNegative(workload.outputTokens);
  const rates = ratesFor(model, inputTokens);
  return requests * (
    (inputTokens * rates.inputUsdPerMillion + outputTokens * rates.outputUsdPerMillion) / MILLION
  );
}

function scoreFor(model: ModelPricing, task: WorkloadTask): number {
  return model.taskScores[task];
}

function floorFor(requirement: QualityRequirement): number {
  return QUALITY_SCORE_FLOOR[requirement];
}

function describeModel(workload: Workload, model: ModelPricing): ModelAlternative {
  const rates = ratesFor(model, safeNonNegative(workload.inputTokens));
  return {
    modelId: model.id,
    name: model.name,
    provider: model.provider,
    qualityScore: scoreFor(model, workload.task),
    monthlyCostUsd: monthlyBaseCost(workload, model),
    inputUsdPerMillion: rates.inputUsdPerMillion,
    outputUsdPerMillion: rates.outputUsdPerMillion,
  };
}

function cohortCachingSavings(workload: Workload, model: ModelPricing, requests: number): number {
  if (model.cachedInputUsdPerMillion === null || model.cacheStorageUsdPerMillionHours !== null) return 0;
  const rates = ratesFor(model, safeNonNegative(workload.inputTokens));
  if (rates.cachedInputUsdPerMillion === null) return 0;
  const cacheShare = safeShare(workload.repeatedPrefixShare);
  const batchShare = safeShare(workload.batchEligibleShare);
  // Cache and batch are modeled on separate request groups; no stacking is assumed.
  return requests * safeNonNegative(workload.inputTokens) * cacheShare * (1 - batchShare) *
    Math.max(0, rates.inputUsdPerMillion - rates.cachedInputUsdPerMillion) / MILLION;
}

function cohortBatchSavings(workload: Workload, model: ModelPricing, requests: number): number {
  if (model.batchDiscount === null) return 0;
  return requests * safeShare(workload.batchEligibleShare) * monthlyBaseCost({ ...workload, requests: 1 }, model) * model.batchDiscount;
}

export function calculateWorkloadOptimization(workload: Workload): WorkloadOptimization {
  const current = MODEL_PRICING.find((item) => item.id === workload.modelId) ?? MODEL_PRICING[0];
  const requests = safeNonNegative(workload.requests);
  const currentMonthlyUsd = monthlyBaseCost(workload, current);
  const qualityFloor = floorFor(workload.qualityRequirement);
  const modelAlternatives = MODEL_PRICING
    .filter((candidate) => candidate.id !== current.id && scoreFor(candidate, workload.task) >= qualityFloor)
    .map((candidate) => ({ model: candidate, estimate: describeModel(workload, candidate) }))
    .sort((a, b) => a.estimate.monthlyCostUsd - b.estimate.monthlyCostUsd || b.estimate.qualityScore - a.estimate.qualityScore);

  const cheaper = modelAlternatives.filter((entry) => entry.estimate.monthlyCostUsd < currentMonthlyUsd);
  const routeTarget = cheaper[0]?.model;
  const downgradeTarget = cheaper[1]?.model;
  const routedRequestShare = safeShare(workload.routedRequestShare);
  const routedRequests = routeTarget ? requests * routedRequestShare : 0;
  const downgradedRequests = downgradeTarget ? requests * (1 - routedRequestShare) : 0;
  const retainedRequests = requests - routedRequests - downgradedRequests;

  const routingSavings = routeTarget
    ? routedRequests * (monthlyBaseCost({ ...workload, requests: 1 }, current) - monthlyBaseCost({ ...workload, requests: 1 }, routeTarget))
    : 0;
  const modelDowngradeSavings = downgradeTarget
    ? downgradedRequests * (monthlyBaseCost({ ...workload, requests: 1 }, current) - monthlyBaseCost({ ...workload, requests: 1 }, downgradeTarget))
    : 0;

  const selectedCohorts: Array<{ model: ModelPricing; requests: number }> = [];
  if (routeTarget && routedRequests > 0) selectedCohorts.push({ model: routeTarget, requests: routedRequests });
  if (downgradeTarget && downgradedRequests > 0) selectedCohorts.push({ model: downgradeTarget, requests: downgradedRequests });
  if (retainedRequests > 0) selectedCohorts.push({ model: current, requests: retainedRequests });

  const cachingSavings = selectedCohorts.reduce(
    (sum, cohort) => sum + cohortCachingSavings(workload, cohort.model, cohort.requests),
    0,
  );
  const batchingSavings = selectedCohorts.reduce(
    (sum, cohort) => sum + cohortBatchSavings(workload, cohort.model, cohort.requests),
    0,
  );

  const modelAndRoutingSavings = modelDowngradeSavings + routingSavings;
  const providerOptimizedMonthlyUsd = Math.max(
    0,
    currentMonthlyUsd - modelAndRoutingSavings - cachingSavings - batchingSavings,
  );
  const meterlineSavings = providerOptimizedMonthlyUsd * METERLINE_DISCOUNT;
  const meterlineSimulatedMonthlyUsd = providerOptimizedMonthlyUsd - meterlineSavings;
  const warnings: string[] = [];

  if (workload.batchEligibleShare > 0 && current.batchDiscount === null) {
    warnings.push(`${current.name} has no documented batch discount. A different eligible model may still support batching.`);
  }
  if (workload.batchEligibleShare > 0 && !selectedCohorts.some((cohort) => cohort.model.batchDiscount !== null)) {
    warnings.push("Batch discount is unsupported by the optimized model cohorts and was not applied.");
  }
  if (workload.repeatedPrefixShare > 0 && current.cacheStorageUsdPerMillionHours !== null) {
    warnings.push(`${current.name} has an explicit-cache storage fee that needs a retention-hours input; caching savings were not applied.`);
  }
  if (workload.repeatedPrefixShare > 0 && selectedCohorts.some((cohort) => cohort.model.cacheStorageUsdPerMillionHours !== null)) {
    warnings.push("An optimized model has an explicit-cache storage fee that needs a retention-hours input; its caching savings were not applied.");
  }
  if (workload.repeatedPrefixShare > 0 && current.cachedInputUsdPerMillion === null) {
    warnings.push(`${current.name} has no documented cached-input price. A different eligible model may still support caching.`);
  }
  if (workload.repeatedPrefixShare > 0 && !selectedCohorts.some((cohort) => cohort.model.cachedInputUsdPerMillion !== null && cohort.model.cacheStorageUsdPerMillionHours === null)) {
    warnings.push("Prompt caching is unsupported by the optimized model cohorts and was not applied.");
  }
  if (workload.repeatedPrefixShare > 0 && selectedCohorts.some((cohort) => cohort.model.cacheWriteUsdPerMillion !== null)) {
    warnings.push("Caching assumes warm cache reads; cache writes, expiration, and storage charges are not included.");
  }
  if (workload.repeatedPrefixShare > 0 && workload.batchEligibleShare > 0) {
    warnings.push("Cache and batch shares are treated as separate request groups because their overlap was not provided.");
  }
  warnings.push("Meterline is fictional. Its 20% committed-capacity discount is an assignment-only assumption applied after provider optimizations.");
  if (scoreFor(current, workload.task) < qualityFloor) {
    warnings.push("The selected current model is below the requested task-fit tier; the estimate still uses it as the comparison baseline.");
  }

  return {
    currentModel: describeModel(workload, current),
    alternatives: modelAlternatives.slice(0, 3).map((entry) => entry.estimate),
    currentMonthlyUsd,
    currentAnnualUsd: currentMonthlyUsd * 12,
    providerOptimizedMonthlyUsd,
    providerOptimizedAnnualUsd: providerOptimizedMonthlyUsd * 12,
    meterlineSimulatedMonthlyUsd,
    meterlineSimulatedAnnualUsd: meterlineSimulatedMonthlyUsd * 12,
    monthlySavingsUsd: currentMonthlyUsd - meterlineSimulatedMonthlyUsd,
    annualSavingsUsd: (currentMonthlyUsd - meterlineSimulatedMonthlyUsd) * 12,
    savings: {
      modelDowngrade: modelDowngradeSavings,
      routing: routingSavings,
      caching: cachingSavings,
      batching: batchingSavings,
      meterline: meterlineSavings,
    },
    warnings,
  };
}
