import assert from "node:assert/strict";
import test from "node:test";
import { createPublicReportSnapshot, isPublicReportSnapshot, validateLeadSubmission } from "../src/lib/lead.ts";
import { SYNTHETIC_WORKLOAD } from "../src/lib/workload.ts";

const request = {
  email: "  PERSON@example.com ",
  company: "Example Corp",
  role: "Engineering lead",
  monthlySpendBand: "500_2000",
  intent: "report",
  consent: true,
  workloads: [{ id: "workload-1", ...SYNTHETIC_WORKLOAD }],
};

test("lead validation normalizes email and accepts optional profile fields and intent", () => {
  const result = validateLeadSubmission(request);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.value.email, "person@example.com");
  assert.equal(result.value.company, "Example Corp");
  assert.equal(result.value.role, "Engineering lead");
  assert.equal(result.value.monthlySpendBand, "500_2000");
  assert.equal(result.value.intent, "report");
});

test("lead validation rejects malformed emails, unsupported spend bands, and extra fields", () => {
  assert.equal(validateLeadSubmission({ ...request, email: "not-an-email" }).ok, false);
  assert.equal(validateLeadSubmission({ ...request, monthlySpendBand: "secret" }).ok, false);
  assert.equal(validateLeadSubmission({ ...request, apiKey: "unexpected" }).ok, false);
});

test("lead validation bounds optional text and workload snapshot size", () => {
  assert.equal(validateLeadSubmission({ ...request, company: "x".repeat(121) }).ok, false);
  assert.equal(validateLeadSubmission({ ...request, workloads: [] }).ok, false);
  assert.equal(validateLeadSubmission({
    ...request,
    workloads: Array.from({ length: 11 }, (_, index) => ({ id: `workload-${index}`, ...SYNTHETIC_WORKLOAD })),
  }).ok, false);
});

test("public report snapshot contains model, workload volumes, and estimates but no lead PII or custom workload name", () => {
  const workload = { id: "workload-1", ...SYNTHETIC_WORKLOAD, name: "PRIVATE WORKLOAD NAME" };
  const snapshot = createPublicReportSnapshot([workload], "2026-12-27T00:00:00.000Z");
  const serialized = JSON.stringify(snapshot);

  assert.equal(isPublicReportSnapshot(snapshot), true);
  assert.match(serialized, /requestsPerMonth/);
  assert.match(serialized, /averageInputTokens/);
  assert.match(serialized, /modelName/);
  assert.doesNotMatch(serialized, /PRIVATE WORKLOAD NAME|person@example.com|Example Corp|Engineering lead/);
  assert.equal(isPublicReportSnapshot({ ...snapshot, totals: { ...snapshot.totals, currentMonthlyUsd: Infinity } }), false);
  assert.equal(isPublicReportSnapshot({ ...snapshot, email: "private@example.com" }), false);
  assert.equal(isPublicReportSnapshot({ ...snapshot, totals: { ...snapshot.totals, email: "private@example.com" } }), false);
  assert.equal(isPublicReportSnapshot({ ...snapshot, workloads: [{ ...snapshot.workloads[0], company: "Private Corp" }] }), false);
});
