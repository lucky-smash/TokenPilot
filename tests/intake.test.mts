import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_INTAKE_CHARACTERS,
  parseGeminiIntake,
  validateIntakeText,
} from "../src/lib/intake.ts";
import {
  canReserveDailyLlmBudget,
  DAILY_LLM_CAP_MICROS,
  GEMINI_WORST_CASE_REQUEST_USD,
  MAX_GEMINI_REQUEST_RESERVATION_MICROS,
} from "../src/lib/llm-budget.ts";

function row(overrides: Record<string, unknown> = {}) {
  return {
    name: null,
    modelId: null,
    requests: null,
    inputTokens: null,
    outputTokens: null,
    task: null,
    qualityRequirement: null,
    repeatedPrefixShare: null,
    batchEligibleShare: null,
    ...overrides,
  };
}

const RELEVANT_TEXT = "We plan to use an LLM API for our support chatbot.";

function workloadResult(workloads: unknown[] = [row()], evidence = RELEVANT_TEXT) {
  return { classification: "workload", evidence, workloads };
}

test("intake text validation accepts normal text and rejects empty or over-limit input", () => {
  assert.deepEqual(validateIntakeText("  support workload  "), { ok: true, text: "support workload" });
  assert.equal(validateIntakeText("  ").ok, false);
  assert.equal(validateIntakeText("x".repeat(MAX_INTAKE_CHARACTERS + 1)).ok, false);
});

test("unrelated descriptions are accepted only with matching evidence and no workloads", () => {
  const text = "I like playing video games and watching movies on weekends.";
  assert.deepEqual(
    parseGeminiIntake({ classification: "unrelated", evidence: text, workloads: [] }, text),
    { classification: "unrelated", evidence: text, workloads: [] },
  );
});

test("valid but incomplete LLM workloads preserve missing fields as null", () => {
  const result = workloadResult([row()]);
  assert.deepEqual(parseGeminiIntake(result, RELEVANT_TEXT), result);
});

test("classification and workload-array combinations must be consistent", () => {
  const irrelevantText = "I like playing video games and watching movies on weekends.";
  assert.equal(parseGeminiIntake({ classification: "unrelated", evidence: irrelevantText, workloads: [row()] }, irrelevantText), null);
  assert.equal(parseGeminiIntake({ classification: "unclear", evidence: irrelevantText, workloads: [row()] }, irrelevantText), null);
  assert.equal(parseGeminiIntake({ classification: "workload", evidence: RELEVANT_TEXT, workloads: [] }, RELEVANT_TEXT), null);
});

test("classification responses reject invalid labels, missing fields, and unsupported properties", () => {
  assert.equal(parseGeminiIntake({ classification: "maybe", evidence: RELEVANT_TEXT, workloads: [] }, RELEVANT_TEXT), null);
  assert.equal(parseGeminiIntake({ classification: "unclear", evidence: RELEVANT_TEXT }, RELEVANT_TEXT), null);
  assert.equal(parseGeminiIntake({ ...workloadResult(), extra: true }, RELEVANT_TEXT), null);
});

test("classification evidence must be a non-empty exact excerpt from the input", () => {
  assert.equal(parseGeminiIntake(workloadResult([row()], "A paraphrase of the description."), RELEVANT_TEXT), null);
  assert.equal(parseGeminiIntake(workloadResult([row()], "  "), RELEVANT_TEXT), null);
  assert.equal(parseGeminiIntake(workloadResult([row()], "x".repeat(241)), `${"x".repeat(241)} ${RELEVANT_TEXT}`), null);
});

test("workload validation rejects missing keys and unexpected workload fields", () => {
  const missingField: Record<string, unknown> = row();
  delete missingField.batchEligibleShare;
  assert.equal(parseGeminiIntake(workloadResult([missingField]), RELEVANT_TEXT), null);
  assert.equal(parseGeminiIntake(workloadResult([row({ guessedProvider: "OpenAI" })]), RELEVANT_TEXT), null);
});

test("workload validation rejects model IDs outside the current catalogue", () => {
  assert.equal(parseGeminiIntake(workloadResult([row({ modelId: "made-up-model" })]), RELEVANT_TEXT), null);
});

test("workload validation rejects negative, fractional, unsafe, or non-finite counts", () => {
  for (const requests of [-1, 1.5, Number.MAX_SAFE_INTEGER + 1, Infinity]) {
    assert.equal(parseGeminiIntake(workloadResult([row({ requests })]), RELEVANT_TEXT), null);
  }
});

test("workload validation rejects unsupported enum and share values", () => {
  assert.equal(parseGeminiIntake(workloadResult([row({ task: "unknown" })]), RELEVANT_TEXT), null);
  assert.equal(parseGeminiIntake(workloadResult([row({ qualityRequirement: "best" })]), RELEVANT_TEXT), null);
  assert.equal(parseGeminiIntake(workloadResult([row({ repeatedPrefixShare: 1.01 })]), RELEVANT_TEXT), null);
  assert.equal(parseGeminiIntake(workloadResult([row({ batchEligibleShare: -0.1 })]), RELEVANT_TEXT), null);
});

test("workload classification accepts one to ten workload lines", () => {
  assert.equal(parseGeminiIntake(workloadResult([]), RELEVANT_TEXT), null);
  assert.equal(parseGeminiIntake(workloadResult(Array.from({ length: 11 }, () => row())), RELEVANT_TEXT), null);
  const result = parseGeminiIntake(workloadResult([row(), row()]), RELEVANT_TEXT);
  assert.equal(result?.classification, "workload");
  assert.equal(result?.workloads.length, 2);
});

test("conservative Gemini budget reservation exceeds the model's documented maximum request cost", () => {
  assert.ok(GEMINI_WORST_CASE_REQUEST_USD < MAX_GEMINI_REQUEST_RESERVATION_MICROS / 1_000_000);
  assert.equal(DAILY_LLM_CAP_MICROS / MAX_GEMINI_REQUEST_RESERVATION_MICROS, 10);
});

test("daily budget checks reject concurrent overspend amounts and invalid counters", () => {
  assert.equal(canReserveDailyLlmBudget(4_500_000, 500_000), true);
  assert.equal(canReserveDailyLlmBudget(4_500_001, 500_000), false);
  assert.equal(canReserveDailyLlmBudget(-1, 500_000), false);
  assert.equal(canReserveDailyLlmBudget(0, 1.5), false);
});
