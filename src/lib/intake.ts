import { MODEL_PRICING, type QualityRequirement, type WorkloadTask } from "../data/pricing.ts";

export const MAX_INTAKE_CHARACTERS = 4_000;
export const GEMINI_MODEL = "gemini-3.5-flash-lite";
export const MAX_REQUESTS_PER_IP_PER_MINUTE = 5;
export const MAX_REQUESTS_PER_DAY = 50;

export interface ExtractedWorkload {
  name: string | null;
  modelId: string | null;
  requests: number | null;
  inputTokens: number | null;
  outputTokens: number | null;
  task: WorkloadTask | null;
  qualityRequirement: QualityRequirement | null;
  repeatedPrefixShare: number | null;
  batchEligibleShare: number | null;
}

export type IntakeClassification = "workload" | "unrelated" | "unclear";

export type ParsedGeminiIntake =
  | { classification: "workload"; evidence: string; workloads: ExtractedWorkload[] }
  | { classification: "unrelated" | "unclear"; evidence: string; workloads: [] };

const TASKS = new Set<WorkloadTask>(["chat", "classification", "summarization", "code", "rag", "agentic"]);
const QUALITY = new Set<QualityRequirement>(["high", "balanced", "economy"]);
const MODEL_IDS = new Set(MODEL_PRICING.map((model) => model.id));
const FIELD_NAMES = [
  "name", "modelId", "requests", "inputTokens", "outputTokens", "task",
  "qualityRequirement", "repeatedPrefixShare", "batchEligibleShare",
] as const;

export type IntakeField = (typeof FIELD_NAMES)[number];

export type IntakeValidation =
  | { ok: true; text: string }
  | { ok: false; reason: "invalid" | "too_long" };

export function validateIntakeText(value: unknown): IntakeValidation {
  if (typeof value !== "string" || value.trim().length === 0) return { ok: false, reason: "invalid" };
  if (value.length > MAX_INTAKE_CHARACTERS) return { ok: false, reason: "too_long" };
  return { ok: true, text: value.trim() };
}

function nullableString(value: unknown, maxLength: number): value is string | null {
  return value === null || (typeof value === "string" && value.trim().length > 0 && value.length <= maxLength);
}

function nullableCount(value: unknown): value is number | null {
  return value === null || (typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= 1_000_000_000);
}

function nullableShare(value: unknown): value is number | null {
  return value === null || (typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 1);
}

function isExtractedWorkload(value: unknown): value is ExtractedWorkload {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const row = value as Record<string, unknown>;
  if (Object.keys(row).some((key) => !FIELD_NAMES.includes(key as IntakeField))) return false;
  if (FIELD_NAMES.some((key) => !(key in row))) return false;
  return nullableString(row.name, 80) &&
    (row.modelId === null || (typeof row.modelId === "string" && MODEL_IDS.has(row.modelId))) &&
    nullableCount(row.requests) && nullableCount(row.inputTokens) && nullableCount(row.outputTokens) &&
    (row.task === null || (typeof row.task === "string" && TASKS.has(row.task as WorkloadTask))) &&
    (row.qualityRequirement === null || (typeof row.qualityRequirement === "string" && QUALITY.has(row.qualityRequirement as QualityRequirement))) &&
    nullableShare(row.repeatedPrefixShare) && nullableShare(row.batchEligibleShare);
}

export function parseGeminiIntake(raw: unknown, sourceText: string): ParsedGeminiIntake | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const result = raw as Record<string, unknown>;
  if (Object.keys(result).some((key) => !["classification", "evidence", "workloads"].includes(key))) return null;
  if (Object.keys(result).length !== 3) return null;
  if (result.classification !== "workload" && result.classification !== "unrelated" && result.classification !== "unclear") return null;
  if (typeof result.evidence !== "string" || result.evidence.trim().length === 0 || result.evidence.length > 240) return null;
  if (!sourceText.includes(result.evidence)) return null;
  if (!Array.isArray(result.workloads) || result.workloads.length > 10) return null;

  if (result.classification === "workload") {
    if (result.workloads.length < 1 || !result.workloads.every(isExtractedWorkload)) return null;
    return { classification: "workload", evidence: result.evidence, workloads: result.workloads };
  }
  if (result.workloads.length !== 0) return null;
  return { classification: result.classification, evidence: result.evidence, workloads: [] };
}

/** Process-local protection for development. A deployed multi-instance app needs shared durable counters. */
export class IntakeRateLimiter {
  private readonly requestsByIp = new Map<string, number[]>();
  private dailyCount = 0;
  private day = new Date().toISOString().slice(0, 10);

  take(ip: string, now = Date.now()): "allowed" | "ip_limit" | "daily_limit" {
    const day = new Date(now).toISOString().slice(0, 10);
    if (day !== this.day) {
      this.day = day;
      this.dailyCount = 0;
      this.requestsByIp.clear();
    }
    if (this.dailyCount >= MAX_REQUESTS_PER_DAY) return "daily_limit";
    const recent = (this.requestsByIp.get(ip) ?? []).filter((time) => now - time < 60_000);
    if (recent.length >= MAX_REQUESTS_PER_IP_PER_MINUTE) {
      this.requestsByIp.set(ip, recent);
      return "ip_limit";
    }
    recent.push(now);
    this.requestsByIp.set(ip, recent);
    this.dailyCount += 1;
    return "allowed";
  }
}

export const GEMINI_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    classification: { type: "STRING", enum: ["workload", "unrelated", "unclear"] },
    evidence: { type: "STRING" },
    workloads: {
      type: "ARRAY",
      minItems: 0,
      maxItems: 10,
      items: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING", nullable: true },
          modelId: { type: "STRING", nullable: true },
          requests: { type: "INTEGER", nullable: true },
          inputTokens: { type: "INTEGER", nullable: true },
          outputTokens: { type: "INTEGER", nullable: true },
          task: { type: "STRING", nullable: true, enum: [...TASKS] },
          qualityRequirement: { type: "STRING", nullable: true, enum: [...QUALITY] },
          repeatedPrefixShare: { type: "NUMBER", nullable: true },
          batchEligibleShare: { type: "NUMBER", nullable: true },
        },
        required: [...FIELD_NAMES],
      },
    },
  },
  required: ["classification", "evidence", "workloads"],
} as const;
