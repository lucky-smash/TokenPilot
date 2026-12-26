import {
  MODEL_PRICING,
  type QualityRequirement,
  type WorkloadTask,
} from "../data/pricing.ts";

export interface Workload {
  id: string;
  name: string;
  modelId: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  task: WorkloadTask;
  qualityRequirement: QualityRequirement;
  repeatedPrefixShare: number;
  batchEligibleShare: number;
  routedRequestShare: number;
}

export type WorkloadValues = Omit<Workload, "id">;

export const STORAGE_KEY = "tokenpilot.workloads.v2";
export const DEFAULT_ROUTE_SHARE = 0.8;

export const SYNTHETIC_WORKLOAD: WorkloadValues = {
  name: "Website audit / ticket triage (synthetic example)",
  modelId: "gpt-6.1-terra",
  requests: 10_000,
  inputTokens: 5_000,
  outputTokens: 1_000,
  task: "classification",
  qualityRequirement: "balanced",
  repeatedPrefixShare: 0,
  batchEligibleShare: 0,
  routedRequestShare: DEFAULT_ROUTE_SHARE,
};

const TASKS = new Set<WorkloadTask>([
  "chat", "classification", "summarization", "code", "rag", "agentic",
]);
const QUALITY_REQUIREMENTS = new Set<QualityRequirement>(["high", "balanced", "economy"]);

function finiteNonNegative(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
}

function share(value: unknown): number | null {
  const number = finiteNonNegative(value);
  return number === null || number > 1 ? null : number;
}

/** Parse localStorage data defensively. Unknown schema versions are ignored. */
export function parseStoredWorkloads(raw: string | null): Workload[] | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value) || value.length === 0 || value.length > 100) return null;

    const parsed: Workload[] = [];
    for (const item of value) {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      const requests = finiteNonNegative(row.requests);
      const inputTokens = finiteNonNegative(row.inputTokens);
      const outputTokens = finiteNonNegative(row.outputTokens);
      const repeatedPrefixShare = share(row.repeatedPrefixShare);
      const batchEligibleShare = share(row.batchEligibleShare);
      const routedRequestShare = share(row.routedRequestShare);

      if (
        typeof row.id !== "string" || !row.id ||
        typeof row.name !== "string" || row.name.length > 80 ||
        typeof row.modelId !== "string" || !MODEL_PRICING.some((model) => model.id === row.modelId) ||
        typeof row.task !== "string" || !TASKS.has(row.task as WorkloadTask) ||
        typeof row.qualityRequirement !== "string" || !QUALITY_REQUIREMENTS.has(row.qualityRequirement as QualityRequirement) ||
        requests === null || inputTokens === null || outputTokens === null ||
        repeatedPrefixShare === null || batchEligibleShare === null || routedRequestShare === null
      ) return null;

      parsed.push({
        id: row.id,
        name: row.name,
        modelId: row.modelId,
        requests,
        inputTokens,
        outputTokens,
        task: row.task as WorkloadTask,
        qualityRequirement: row.qualityRequirement as QualityRequirement,
        repeatedPrefixShare,
        batchEligibleShare,
        routedRequestShare,
      });
    }
    return parsed;
  } catch {
    return null;
  }
}
