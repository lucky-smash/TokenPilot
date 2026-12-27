import type { QualityRequirement } from "../data/pricing.ts";
import type { ModelAlternative } from "./optimization.ts";

const QUALITY_FLOORS: Readonly<Record<QualityRequirement, number>> = {
  economy: 1,
  balanced: 2,
  high: 3,
};

export type RecommendationAction = "switch" | "keep" | "no-match";

export interface ModelRecommendation {
  action: RecommendationAction;
  model: ModelAlternative;
  reason: string;
}

/** Explain the cheapest quality-qualified option using the optimizer's sorted alternatives. */
export function recommendModel(
  current: ModelAlternative,
  alternatives: readonly ModelAlternative[],
  qualityRequirement: QualityRequirement,
  taskLabel: string,
): ModelRecommendation {
  const floor = QUALITY_FLOORS[qualityRequirement];
  const cheapestSuitable = alternatives[0];
  const currentMeetsTier = current.qualityScore >= floor;

  if (!currentMeetsTier) {
    if (!cheapestSuitable) {
      return {
        action: "no-match",
        model: current,
        reason: `The current model is below the ${qualityRequirement} task-fit tier, and no different catalogue model meets that tier for ${taskLabel}. Review model availability before changing this workload.`,
      };
    }

    return {
      action: "switch",
      model: cheapestSuitable,
      reason: `The current model is below the ${qualityRequirement} task-fit tier. ${cheapestSuitable.name} is the lowest-priced listed alternative that meets the tier for ${taskLabel}.`,
    };
  }

  if (cheapestSuitable && cheapestSuitable.monthlyCostUsd < current.monthlyCostUsd) {
    return {
      action: "switch",
      model: cheapestSuitable,
      reason: `${cheapestSuitable.name} meets the ${qualityRequirement} task-fit tier for ${taskLabel} and has a lower estimated model-only monthly cost than the current model.`,
    };
  }

  return {
    action: "keep",
    model: current,
    reason: `The current model meets the ${qualityRequirement} task-fit tier, and no different suitable catalogue model is cheaper for ${taskLabel}. Provider-level optimization estimates may still reduce cost.`,
  };
}

export function qualityTierLabel(score: number): string {
  if (score >= 3) return "High";
  if (score >= 2) return "Balanced";
  return "Economy";
}
