"use client";

import { useRef, useState } from "react";
import { INITIAL_MODEL_PRICING } from "@/data/pricing";
import { calculateWorkloadCost } from "@/lib/cost";

interface Workload {
  id: string;
  name: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  inputPrice: number;
  outputPrice: number;
}

type WorkloadValues = Omit<Workload, "id">;

const syntheticWorkload: WorkloadValues = {
  name: "Website audit / ticket triage (synthetic example)",
  requests: 10_000,
  inputTokens: 5_000,
  outputTokens: 1_000,
  inputPrice: INITIAL_MODEL_PRICING.inputUsdPerMillion,
  outputPrice: INITIAL_MODEL_PRICING.outputUsdPerMillion,
};

function createWorkload(id: string, values: WorkloadValues): Workload {
  return { id, ...values };
}

function defaultWorkloadValues(name = "New workload"): WorkloadValues {
  return { ...syntheticWorkload, name };
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatTokens(amount: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount);
}

export default function WorkloadCalculator() {
  const [workloads, setWorkloads] = useState<Workload[]>([
    createWorkload("workload-1", syntheticWorkload),
  ]);
  const [draft, setDraft] = useState<WorkloadValues | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const nextWorkloadId = useRef(2);

  function startAddWorkload() {
    setEditingId(null);
    setDraft(defaultWorkloadValues(`Workload ${workloads.length + 1}`));
  }

  function startEditWorkload(workload: Workload) {
    const { id, ...values } = workload;
    setEditingId(id);
    setDraft(values);
  }

  function updateDraft<Key extends keyof WorkloadValues>(key: Key, value: WorkloadValues[Key]) {
    setDraft((currentDraft) => currentDraft ? { ...currentDraft, [key]: value } : currentDraft);
  }

  function saveWorkload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;

    if (editingId) {
      setWorkloads((currentWorkloads) =>
        currentWorkloads.map((workload) =>
          workload.id === editingId ? { ...workload, ...draft } : workload,
        ),
      );
    } else {
      const id = `workload-${nextWorkloadId.current}`;
      nextWorkloadId.current += 1;
      setWorkloads((currentWorkloads) => [...currentWorkloads, createWorkload(id, draft)]);
    }

    setDraft(null);
    setEditingId(null);
  }

  function removeWorkload(id: string) {
    setWorkloads((currentWorkloads) =>
      currentWorkloads.length > 1
        ? currentWorkloads.filter((workload) => workload.id !== id)
        : currentWorkloads,
    );
    if (editingId === id) {
      setDraft(null);
      setEditingId(null);
    }
  }

  function resetSyntheticExample() {
    setWorkloads([createWorkload("workload-1", syntheticWorkload)]);
    setDraft(null);
    setEditingId(null);
    nextWorkloadId.current = 2;
  }

  const workloadEstimates = workloads.map((workload) => ({
    workload,
    estimate: calculateWorkloadCost({
      monthlyRequests: workload.requests,
      inputTokensPerRequest: workload.inputTokens,
      outputTokensPerRequest: workload.outputTokens,
      inputUsdPerMillion: workload.inputPrice,
      outputUsdPerMillion: workload.outputPrice,
    }),
  }));

  const total = workloadEstimates.reduce(
    (sum, { estimate }) => ({
      monthlyInputTokens: sum.monthlyInputTokens + estimate.monthlyInputTokens,
      monthlyOutputTokens: sum.monthlyOutputTokens + estimate.monthlyOutputTokens,
      monthlyInputCostUsd: sum.monthlyInputCostUsd + estimate.monthlyInputCostUsd,
      monthlyOutputCostUsd: sum.monthlyOutputCostUsd + estimate.monthlyOutputCostUsd,
      monthlyTotalUsd: sum.monthlyTotalUsd + estimate.monthlyTotalUsd,
    }),
    {
      monthlyInputTokens: 0,
      monthlyOutputTokens: 0,
      monthlyInputCostUsd: 0,
      monthlyOutputCostUsd: 0,
      monthlyTotalUsd: 0,
    },
  );

  return (
    <>
      <section className="dashboard-overview" id="overview" aria-labelledby="overview-title">
        <div className="dashboard-page-heading">
          <div>
            <p className="eyebrow">COST OVERVIEW</p>
            <h1 id="overview-title">Overview</h1>
            <p>Estimated token spend across the workloads in this browser session.</p>
          </div>
          <a className="button button-dark" href="#workloads">Manage workloads <span aria-hidden="true">↓</span></a>
        </div>

        <div className="summary-grid">
          <article className="summary-card summary-card-primary">
            <span className="summary-label">Estimated monthly cost</span>
            <strong>{formatCurrency(total.monthlyTotalUsd)}</strong>
            <small>{formatCurrency(total.monthlyInputCostUsd)} input · {formatCurrency(total.monthlyOutputCostUsd)} output</small>
          </article>
          <article className="summary-card">
            <span className="summary-label">Annualized at same usage</span>
            <strong>{formatCurrency(total.monthlyTotalUsd * 12)}</strong>
            <small>Monthly estimate × 12 months</small>
          </article>
          <article className="summary-card">
            <span className="summary-label">Workloads</span>
            <strong>{workloads.length}</strong>
            <small>Manual workload lines</small>
          </article>
        </div>
        <p className="dashboard-assumption">Baseline token charges only. Estimates use your entered request volumes, token averages, and rates; retries, tools, images, caching, discounts, and infrastructure are excluded.</p>
      </section>

      <section className="workloads-section" id="workloads" aria-labelledby="workloads-title">
        <div className="section-toolbar">
          <div>
            <p className="eyebrow">WORKLOADS</p>
            <h2 id="workloads-title">Your usage lines</h2>
            <p>Each workload is estimated separately, then included in the summary above.</p>
          </div>
          <div className="toolbar-actions">
            <button className="button button-light" type="button" onClick={resetSyntheticExample}>Reset example</button>
            <button className="button button-dark" type="button" onClick={startAddWorkload}><span aria-hidden="true">＋</span> Add workload</button>
          </div>
        </div>

        <div className="table-card">
          <div className="workload-table-wrap">
            <table className="workload-table">
              <thead>
                <tr>
                  <th scope="col">Workload</th>
                  <th scope="col">Requests / month</th>
                  <th scope="col">Avg tokens (in / out)</th>
                  <th scope="col">Estimated / month</th>
                  <th scope="col"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {workloadEstimates.map(({ workload, estimate }) => (
                  <tr key={workload.id}>
                    <td><span className="table-workload-name">{workload.name || "Unnamed workload"}</span><span className="table-workload-detail">Custom input/output rates</span></td>
                    <td>{formatTokens(workload.requests)}</td>
                    <td>{formatTokens(workload.inputTokens)} / {formatTokens(workload.outputTokens)}</td>
                    <td className="table-cost">{formatCurrency(estimate.monthlyTotalUsd)}</td>
                    <td>
                      <div className="row-actions">
                        <button className="table-action" type="button" onClick={() => startEditWorkload(workload)}>Edit</button>
                        <button className="table-action table-action-danger" type="button" onClick={() => removeWorkload(workload.id)} disabled={workloads.length === 1}>Remove</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="table-footer">
            <span>{workloads.length} workload{workloads.length === 1 ? "" : "s"}</span>
            <span>Rates and usage are editable per workload</span>
          </div>
        </div>

        {draft && (
          <form className="editor-card" onSubmit={saveWorkload} aria-labelledby="editor-title">
            <div className="editor-heading">
              <div><p className="eyebrow">WORKLOAD DETAILS</p><h3 id="editor-title">{editingId ? "Edit workload" : "Add workload"}</h3></div>
              <button className="icon-close" type="button" onClick={() => { setDraft(null); setEditingId(null); }} aria-label="Close editor">×</button>
            </div>
            <div className="editor-grid">
              <label className="field field-full"><span>Workload name</span><input value={draft.name} maxLength={80} onChange={(event) => updateDraft("name", event.target.value)} /></label>
              <label className="field"><span>Requests per month</span><input type="number" min="0" step="1" inputMode="numeric" value={draft.requests} onChange={(event) => updateDraft("requests", Math.max(0, Number(event.target.value) || 0))} /></label>
              <label className="field"><span>Average input tokens / request</span><input type="number" min="0" step="1" inputMode="numeric" value={draft.inputTokens} onChange={(event) => updateDraft("inputTokens", Math.max(0, Number(event.target.value) || 0))} /></label>
              <label className="field"><span>Average output tokens / request</span><input type="number" min="0" step="1" inputMode="numeric" value={draft.outputTokens} onChange={(event) => updateDraft("outputTokens", Math.max(0, Number(event.target.value) || 0))} /></label>
              <label className="field"><span>Input rate / 1M tokens (USD)</span><input type="number" min="0" step="0.01" inputMode="decimal" value={draft.inputPrice} onChange={(event) => updateDraft("inputPrice", Math.max(0, Number(event.target.value) || 0))} /></label>
              <label className="field"><span>Output rate / 1M tokens (USD)</span><input type="number" min="0" step="0.01" inputMode="decimal" value={draft.outputPrice} onChange={(event) => updateDraft("outputPrice", Math.max(0, Number(event.target.value) || 0))} /></label>
            </div>
            <p className="editor-note">New workloads start with the synthetic example&apos;s rates. You can edit them to match the rate you want to estimate.</p>
            <div className="editor-actions">
              <button className="button button-light" type="button" onClick={() => { setDraft(null); setEditingId(null); }}>Cancel</button>
              <button className="button button-dark" type="submit">Save workload</button>
            </div>
          </form>
        )}
      </section>
    </>
  );
}
