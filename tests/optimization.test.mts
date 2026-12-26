import assert from "node:assert/strict";
import test from "node:test";
import { MODEL_PRICING } from "../src/data/pricing.ts";
import { calculateWorkloadOptimization } from "../src/lib/optimization.ts";
import { parseStoredWorkloads, SYNTHETIC_WORKLOAD, type Workload } from "../src/lib/workload.ts";

function workload(overrides: Partial<Workload> = {}): Workload {
  return { id: "test-row", ...SYNTHETIC_WORKLOAD, ...overrides };
}

test("catalog contains 18+ priced models from all six required providers", () => {
  assert.ok(MODEL_PRICING.length >= 18);
  assert.equal(new Set(MODEL_PRICING.map((model) => model.provider)).size, 6);
});

test("baseline monthly cost uses per-million input and output token prices", () => {
  const result = calculateWorkloadOptimization(workload());
  assert.equal(result.currentMonthlyUsd, 100);
  assert.equal(result.currentAnnualUsd, 1200);
});

test("high quality floor filters out models without 3/3 task fit", () => {
  const result = calculateWorkloadOptimization(workload({ qualityRequirement: "high" }));
  assert.ok(result.alternatives.every((model) => model.qualityScore === 3));
});

test("provider-specific cached input rate lowers only the repeated prefix estimate", () => {
  const withPrefix = calculateWorkloadOptimization(workload({ repeatedPrefixShare: 0.5 }));
  const withoutPrefix = calculateWorkloadOptimization(workload({ repeatedPrefixShare: 0 }));
  assert.ok(withPrefix.savings.caching > 0);
  assert.equal(withoutPrefix.savings.caching, 0);
});

test("batch discount applies to eligible models and is absent for DeepSeek", () => {
  const supported = calculateWorkloadOptimization(workload({ batchEligibleShare: 1 }));
  const unsupported = calculateWorkloadOptimization(workload({ modelId: "deepseek-flash", batchEligibleShare: 1 }));
  assert.ok(supported.savings.batching > 0);
  assert.equal(MODEL_PRICING.find((model) => model.id === "deepseek-flash")?.batchDiscount, null);
  assert.ok(unsupported.warnings.some((warning) => warning.includes("no documented batch discount")));
});

test("batch and cache are separate request groups, so fully batched traffic gets no cache savings", () => {
  const result = calculateWorkloadOptimization(workload({ repeatedPrefixShare: 1, batchEligibleShare: 1 }));
  assert.equal(result.savings.caching, 0);
  assert.ok(result.savings.batching > 0);
  assert.ok(result.warnings.some((warning) => warning.includes("separate request groups")));
});

test("route and downgrade savings operate on disjoint request shares without double-counting", () => {
  const result = calculateWorkloadOptimization(workload({
    modelId: "gpt-6.3-astra",
    qualityRequirement: "economy",
    routedRequestShare: 0.8,
    repeatedPrefixShare: 0.4,
    batchEligibleShare: 0.25,
  }));
  const accounted = result.savings.modelDowngrade + result.savings.routing + result.savings.caching + result.savings.batching;
  assert.ok(result.savings.routing > 0);
  assert.ok(result.savings.modelDowngrade > 0);
  assert.ok(Math.abs(result.currentMonthlyUsd - result.providerOptimizedMonthlyUsd - accounted) < 1e-9);
});

test("Meterline's assumed 20% is applied once after provider optimizations", () => {
  const result = calculateWorkloadOptimization(workload({ modelId: "gpt-6.3-astra", qualityRequirement: "economy" }));
  assert.ok(Math.abs(result.savings.meterline - result.providerOptimizedMonthlyUsd * 0.2) < 1e-9);
  assert.ok(Math.abs(result.meterlineSimulatedMonthlyUsd - result.providerOptimizedMonthlyUsd * 0.8) < 1e-9);
  assert.ok(Math.abs(result.monthlySavingsUsd - Object.values(result.savings).reduce((sum, value) => sum + value, 0)) < 1e-9);
});

test("stored workload data rejects invalid model IDs and out-of-range shares", () => {
  const valid = [{ id: "one", ...SYNTHETIC_WORKLOAD }];
  assert.equal(parseStoredWorkloads(JSON.stringify(valid))?.length, 1);
  assert.equal(parseStoredWorkloads(JSON.stringify([{ ...valid[0], modelId: "not-a-model" }])), null);
  assert.equal(parseStoredWorkloads(JSON.stringify([{ ...valid[0], batchEligibleShare: 1.1 }])), null);
  assert.equal(parseStoredWorkloads("not-json"), null);
});

test("stored workload validation rejects missing and malformed records", () => {
  assert.equal(parseStoredWorkloads(JSON.stringify([null])), null);
  assert.equal(parseStoredWorkloads(JSON.stringify([{ id: "", ...SYNTHETIC_WORKLOAD }])), null);
  assert.equal(parseStoredWorkloads(JSON.stringify([])), null);
});

test("stored workload validation enforces supported task, quality, and finite numeric inputs", () => {
  const valid = { id: "one", ...SYNTHETIC_WORKLOAD };
  assert.equal(parseStoredWorkloads(JSON.stringify([{ ...valid, task: "unknown" }])), null);
  assert.equal(parseStoredWorkloads(JSON.stringify([{ ...valid, qualityRequirement: "unknown" }])), null);
  assert.equal(parseStoredWorkloads(JSON.stringify([{ ...valid, requests: Number.POSITIVE_INFINITY }])), null);
  assert.equal(parseStoredWorkloads(JSON.stringify([{ ...valid, inputTokens: -1 }])), null);
});
