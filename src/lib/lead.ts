import { PROVIDER_LABELS, TASK_LABELS, type QualityRequirement, type WorkloadTask } from "../data/pricing.ts";
import { calculateWorkloadOptimization } from "./optimization.ts";
import { parseStoredWorkloads, type Workload } from "./workload.ts";

export const MAX_REPORT_WORKLOADS = 10;
export const LEAD_SPEND_BANDS = ["under_50", "50_500", "500_2000", "2000_plus", "prefer_not_to_say"] as const;
export type LeadSpendBand = (typeof LEAD_SPEND_BANDS)[number];
export type LeadIntent = "report" | "price_alert";

export interface LeadSubmission {
  email: string;
  company: string | null;
  role: string | null;
  monthlySpendBand: LeadSpendBand | null;
  intent: LeadIntent;
  consent: true;
  workloads: Workload[];
}

export interface PublicReportWorkload {
  label: string;
  modelName: string;
  provider: string;
  task: WorkloadTask;
  qualityRequirement: QualityRequirement;
  requestsPerMonth: number;
  averageInputTokens: number;
  averageOutputTokens: number;
  currentMonthlyUsd: number;
  providerOptimizedMonthlyUsd: number;
  meterlineSimulatedMonthlyUsd: number;
  estimatedAnnualSavingsUsd: number;
}

export interface PublicReportSnapshot {
  version: 1;
  createdAt: string;
  workloads: PublicReportWorkload[];
  totals: {
    currentMonthlyUsd: number;
    providerOptimizedMonthlyUsd: number;
    meterlineSimulatedMonthlyUsd: number;
    estimatedAnnualSavingsUsd: number;
  };
}

export type LeadValidation =
  | { ok: true; value: LeadSubmission }
  | { ok: false; code: "invalid_request" | "too_many_workloads"; message: string };

function optionalText(value: unknown, maxLength: number): string | null | undefined {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string" || value.trim().length > maxLength) return undefined;
  return value.trim() || null;
}

export function validateLeadSubmission(raw: unknown): LeadValidation {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, code: "invalid_request", message: "Check the lead form fields and try again." };
  }
  const body = raw as Record<string, unknown>;
  const allowed = new Set(["email", "company", "role", "monthlySpendBand", "intent", "consent", "workloads"]);
  if (Object.keys(body).some((key) => !allowed.has(key))) {
    return { ok: false, code: "invalid_request", message: "The report request contains unsupported fields." };
  }

  if (typeof body.email !== "string" || body.email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
    return { ok: false, code: "invalid_request", message: "Enter a valid email address." };
  }
  const company = optionalText(body.company, 120);
  const role = optionalText(body.role, 120);
  if (company === undefined || role === undefined) {
    return { ok: false, code: "invalid_request", message: "Company and role must each be 120 characters or fewer." };
  }

  const spendBand = body.monthlySpendBand === undefined || body.monthlySpendBand === null || body.monthlySpendBand === ""
    ? null
    : body.monthlySpendBand;
  if (spendBand !== null && (typeof spendBand !== "string" || !LEAD_SPEND_BANDS.includes(spendBand as LeadSpendBand))) {
    return { ok: false, code: "invalid_request", message: "Choose a listed monthly spend band or leave it blank." };
  }
  if (body.intent !== "report" && body.intent !== "price_alert") {
    return { ok: false, code: "invalid_request", message: "Choose report delivery or a price-alert request." };
  }
  if (body.consent !== true) {
    return { ok: false, code: "invalid_request", message: "Consent is required to save and email this report." };
  }
  if (!Array.isArray(body.workloads) || body.workloads.length === 0) {
    return { ok: false, code: "invalid_request", message: "Add at least one workload before requesting a report." };
  }
  if (body.workloads.length > MAX_REPORT_WORKLOADS) {
    return { ok: false, code: "too_many_workloads", message: `Reports support up to ${MAX_REPORT_WORKLOADS} workload lines.` };
  }

  const workloads = parseStoredWorkloads(JSON.stringify(body.workloads));
  if (!workloads || workloads.some((workload) =>
    workload.requests > 1_000_000_000 || workload.inputTokens > 10_000_000 || workload.outputTokens > 10_000_000
  )) {
    return { ok: false, code: "invalid_request", message: "One or more workload values are invalid or exceed report limits." };
  }

  return {
    ok: true,
    value: {
      email: body.email.trim().toLowerCase(),
      company,
      role,
      monthlySpendBand: spendBand as LeadSpendBand | null,
      intent: body.intent,
      consent: true,
      workloads,
    },
  };
}

export function createPublicReportSnapshot(workloads: readonly Workload[], createdAt = new Date().toISOString()): PublicReportSnapshot {
  const rows = workloads.map((workload, index) => {
    const result = calculateWorkloadOptimization(workload);
    const model = result.currentModel;
    return {
      label: `Workload ${index + 1}`,
      modelName: model.name,
      provider: PROVIDER_LABELS[model.provider as keyof typeof PROVIDER_LABELS],
      task: workload.task,
      qualityRequirement: workload.qualityRequirement,
      requestsPerMonth: workload.requests,
      averageInputTokens: workload.inputTokens,
      averageOutputTokens: workload.outputTokens,
      currentMonthlyUsd: result.currentMonthlyUsd,
      providerOptimizedMonthlyUsd: result.providerOptimizedMonthlyUsd,
      meterlineSimulatedMonthlyUsd: result.meterlineSimulatedMonthlyUsd,
      estimatedAnnualSavingsUsd: result.annualSavingsUsd,
    } satisfies PublicReportWorkload;
  });

  return {
    version: 1,
    createdAt,
    workloads: rows,
    totals: {
      currentMonthlyUsd: rows.reduce((sum, row) => sum + row.currentMonthlyUsd, 0),
      providerOptimizedMonthlyUsd: rows.reduce((sum, row) => sum + row.providerOptimizedMonthlyUsd, 0),
      meterlineSimulatedMonthlyUsd: rows.reduce((sum, row) => sum + row.meterlineSimulatedMonthlyUsd, 0),
      estimatedAnnualSavingsUsd: rows.reduce((sum, row) => sum + row.estimatedAnnualSavingsUsd, 0),
    },
  };
}

export function isPublicReportSnapshot(value: unknown): value is PublicReportSnapshot {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const snapshot = value as Record<string, unknown>;
  if (Object.keys(snapshot).some((key) => !["version", "createdAt", "workloads", "totals"].includes(key))) return false;
  if (snapshot.version !== 1 || typeof snapshot.createdAt !== "string" || !Array.isArray(snapshot.workloads)) return false;
  if (snapshot.workloads.length === 0 || snapshot.workloads.length > MAX_REPORT_WORKLOADS) return false;
  const totals = snapshot.totals;
  if (!totals || typeof totals !== "object" || Array.isArray(totals)) return false;
  const totalValues = totals as Record<string, unknown>;
  const totalKeys = ["currentMonthlyUsd", "providerOptimizedMonthlyUsd", "meterlineSimulatedMonthlyUsd", "estimatedAnnualSavingsUsd"];
  if (Object.keys(totalValues).some((key) => !totalKeys.includes(key))) return false;
  if (totalKeys.some((key) => typeof totalValues[key] !== "number" || !Number.isFinite(totalValues[key]) || (totalValues[key] as number) < 0)) return false;

  return snapshot.workloads.every((candidate) => {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) return false;
    const row = candidate as Record<string, unknown>;
    const allowedRowKeys = ["label", "modelName", "provider", "task", "qualityRequirement", "requestsPerMonth", "averageInputTokens", "averageOutputTokens", "currentMonthlyUsd", "providerOptimizedMonthlyUsd", "meterlineSimulatedMonthlyUsd", "estimatedAnnualSavingsUsd"];
    if (Object.keys(row).some((key) => !allowedRowKeys.includes(key))) return false;
    return typeof row.label === "string" &&
      typeof row.modelName === "string" && typeof row.provider === "string" &&
      typeof row.task === "string" && row.task in TASK_LABELS &&
      (row.qualityRequirement === "high" || row.qualityRequirement === "balanced" || row.qualityRequirement === "economy") &&
      [row.requestsPerMonth, row.averageInputTokens, row.averageOutputTokens, row.currentMonthlyUsd,
        row.providerOptimizedMonthlyUsd, row.meterlineSimulatedMonthlyUsd, row.estimatedAnnualSavingsUsd]
        .every((number) => typeof number === "number" && Number.isFinite(number) && number >= 0);
  });
}
