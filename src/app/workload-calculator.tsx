"use client";

import { useEffect, useState } from "react";
import {
  MODEL_PRICING,
  PROVIDER_LABELS,
  TASK_LABELS,
  type QualityRequirement,
  type WorkloadTask,
} from "@/data/pricing";
import { calculateWorkloadOptimization } from "@/lib/optimization";
import { qualityTierLabel, recommendModel } from "@/lib/recommendation";
import type { LeadIntent } from "@/lib/lead";
import IntakePanel from "@/app/intake-panel";
import LeadCapture from "@/app/lead-capture";
import {
  STORAGE_KEY,
  SYNTHETIC_WORKLOAD,
  parseStoredWorkloads,
  type Workload,
  type WorkloadValues,
} from "@/lib/workload";

const QUALITY_LABELS: Readonly<Record<QualityRequirement, string>> = {
  high: "High — strongest available",
  balanced: "Balanced — capable mid-tier or better",
  economy: "Economy — lowest suitable tier",
};

function currency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount);
}

function count(amount: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount);
}

function freshValues(name: string): WorkloadValues {
  return { ...SYNTHETIC_WORKLOAD, name };
}

function editableValues(workload: Workload): WorkloadValues {
  return {
    name: workload.name,
    modelId: workload.modelId,
    requests: workload.requests,
    inputTokens: workload.inputTokens,
    outputTokens: workload.outputTokens,
    task: workload.task,
    qualityRequirement: workload.qualityRequirement,
    repeatedPrefixShare: workload.repeatedPrefixShare,
    batchEligibleShare: workload.batchEligibleShare,
    routedRequestShare: workload.routedRequestShare,
  };
}

export default function WorkloadCalculator() {
  const [workloads, setWorkloads] = useState<Workload[]>([
    { id: "workload-default", ...SYNTHETIC_WORKLOAD },
  ]);
  const [storageReady, setStorageReady] = useState(false);
  const [draft, setDraft] = useState<WorkloadValues | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [leadIntent, setLeadIntent] = useState<LeadIntent>("report");

  useEffect(() => {
    const saved = parseStoredWorkloads(window.localStorage.getItem(STORAGE_KEY));
    if (saved) setWorkloads(saved);
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (storageReady) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
  }, [storageReady, workloads]);

  function startAddWorkload() {
    setEditingId(null);
    setDraft(freshValues(`Workload ${workloads.length + 1}`));
  }

  function startEditWorkload(workload: Workload) {
    setEditingId(workload.id);
    setDraft(editableValues(workload));
  }

  function updateDraft<Key extends keyof WorkloadValues>(key: Key, value: WorkloadValues[Key]) {
    setDraft((current) => current ? { ...current, [key]: value } : current);
  }

  function saveWorkload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    if (editingId) {
      setWorkloads((current) => current.map((item) => item.id === editingId ? { ...item, ...draft } : item));
    } else {
      setWorkloads((current) => [...current, { id: crypto.randomUUID(), ...draft }]);
    }
    setDraft(null);
    setEditingId(null);
  }

  function removeWorkload(id: string) {
    setWorkloads((current) => current.length > 1 ? current.filter((item) => item.id !== id) : current);
    if (editingId === id) {
      setDraft(null);
      setEditingId(null);
    }
  }

  function resetSyntheticExample() {
    setWorkloads([{ id: "workload-default", ...SYNTHETIC_WORKLOAD }]);
    setDraft(null);
    setEditingId(null);
  }

  const rows = workloads.map((workload) => {
    const result = calculateWorkloadOptimization(workload);
    return {
      workload,
      result,
      recommendation: recommendModel(
        result.currentModel,
        result.alternatives,
        workload.qualityRequirement,
        TASK_LABELS[workload.task],
      ),
    };
  });
  const total = rows.reduce((sum, { result }) => ({
    current: sum.current + result.currentMonthlyUsd,
    provider: sum.provider + result.providerOptimizedMonthlyUsd,
    meterline: sum.meterline + result.meterlineSimulatedMonthlyUsd,
    annualSavings: sum.annualSavings + result.annualSavingsUsd,
  }), { current: 0, provider: 0, meterline: 0, annualSavings: 0 });
  const savingsByLever = [
    { key: "modelDowngrade", label: "Model choice" },
    { key: "routing", label: "Routing" },
    { key: "caching", label: "Prompt caching" },
    { key: "batching", label: "Batch" },
    { key: "meterline", label: "Meterline assumption" },
  ].map(({ key, label }) => ({
    key,
    label,
    amount: rows.reduce((sum, { result }) => sum + result.savings[key as keyof typeof result.savings], 0),
  }));
  const largestLeverSaving = Math.max(0, ...savingsByLever.map(({ amount }) => amount));
  const estimatedProviderSavings = total.current - total.provider;
  const estimatedScenarioSavings = total.current - total.meterline;
  const showPriceAlertOffer = estimatedProviderSavings < 50 || estimatedScenarioSavings < 50;

  return (
    <>
      <section className="dashboard-overview" id="overview" aria-labelledby="overview-title">
        <div className="dashboard-page-heading">
          <div>
            <p className="eyebrow">COST OVERVIEW</p>
            <h1 id="overview-title">Overview</h1>
            <p>Deterministic estimates from your workload inputs and published token prices.</p>
          </div>
          <a className="button button-dark" href="#workloads">Manage workloads <span aria-hidden="true">↓</span></a>
        </div>

        <div className="summary-grid">
          <article className="summary-card summary-card-current">
            <span className="summary-label">Current monthly cost</span>
            <strong>{currency(total.current)}</strong>
            <small>Annualized: {currency(total.current * 12)}</small>
          </article>
          <article className="summary-card summary-card-optimized">
            <span className="summary-label">Optimized monthly cost</span>
            <strong>{currency(total.provider)}</strong>
            <small>Model choice, route split, cache and batch assumptions</small>
          </article>
          <article className="summary-card summary-card-meterline">
            <span className="summary-label">With fictional Meterline scenario</span>
            <strong>{currency(total.meterline)}</strong>
            <small>Annual savings: {currency(total.annualSavings)}</small>
          </article>
        </div>
        <p className="dashboard-assumption">All savings are estimates based on workload inputs and listed prices; they are not guaranteed. Meterline is fictional; its 20% committed-capacity discount is an assignment assumption, not a provider offer.</p>

        <section className="savings-chart-card" aria-labelledby="savings-chart-title">
          <div className="savings-chart-heading">
            <div>
              <p className="eyebrow">ESTIMATED MONTHLY CONTRIBUTION</p>
              <h2 id="savings-chart-title">Savings by optimization lever</h2>
              <p>These amounts come from the existing deterministic optimizer and add up to the Meterline scenario estimate.</p>
            </div>
            <strong>{currency(estimatedScenarioSavings)}<small>/month estimated</small></strong>
          </div>
          <ul className="savings-chart-list">
            {savingsByLever.map(({ key, label, amount }) => {
              const barWidth = largestLeverSaving > 0 ? (amount / largestLeverSaving) * 100 : 0;
              return (
                <li key={key}>
                  <span>{label}</span>
                  <div className="savings-chart-track" role="img" aria-label={`${label}: ${currency(amount)} estimated monthly savings`}>
                    <span aria-hidden="true" style={{ width: `${barWidth}%` }} />
                  </div>
                  <strong>{currency(amount)}</strong>
                </li>
              );
            })}
          </ul>
        </section>

        {estimatedScenarioSavings > 1000 && (
          <aside className="meterline-threshold-callout" aria-labelledby="meterline-callout-title">
            <div>
              <p className="eyebrow">ASSIGNMENT SCENARIO</p>
              <h2 id="meterline-callout-title">Estimated savings exceed $1,000 per month</h2>
              <p>The estimate includes Meterline’s fictional assumed 20% committed-capacity discount after provider optimizations. This is not a real offer or guaranteed saving.</p>
            </div>
            <strong>{currency(estimatedScenarioSavings)}<small>/month estimated</small></strong>
          </aside>
        )}

        {showPriceAlertOffer && (
          <aside className="price-alert-offer" aria-labelledby="price-alert-title">
            <div>
              <p className="eyebrow">LOW-SAVINGS SCENARIO</p>
              <h2 id="price-alert-title">Want to hear when provider prices change?</h2>
              <p>
                {estimatedProviderSavings < 50
                  ? "Provider-level savings are currently below $50/month, so this workload may already be cost-efficient under the modeled options."
                  : "Estimated total savings are currently below $50/month."}
                {" "}A price-drop alert signup is planned with MVP-5; no email is collected here yet.
              </p>
            </div>
            <button className="button button-light" type="button" onClick={() => {
              setLeadIntent("price_alert");
              document.getElementById("lead-capture")?.scrollIntoView({ block: "start" });
            }}>Request a price-drop alert</button>
          </aside>
        )}
      </section>

      <section className="workloads-section" id="workloads" aria-labelledby="workloads-title">
        <div className="section-toolbar">
          <div>
            <p className="eyebrow">WORKLOADS</p>
            <h2 id="workloads-title">Your usage lines</h2>
            <p>Inputs and estimates stay in this browser on this device.</p>
          </div>
          <div className="toolbar-actions">
            <button className="button button-light" type="button" onClick={resetSyntheticExample}>Reset example</button>
            <button className="button button-dark" type="button" onClick={startAddWorkload}><span aria-hidden="true">＋</span> Add workload</button>
          </div>
        </div>

        <IntakePanel
          onSave={(value) => setWorkloads((current) => [...current, { id: crypto.randomUUID(), ...value }])}
          onManual={startAddWorkload}
        />

        <div className="table-card">
          <div className="workload-table-wrap">
            <table className="workload-table optimization-table">
              <thead>
                <tr>
                  <th scope="col">Workload / model</th>
                  <th scope="col">Task / quality</th>
                  <th scope="col">Requests / month</th>
                  <th scope="col">Current / month</th>
                  <th scope="col">Estimated / month</th>
                  <th scope="col"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ workload, result }) => (
                  <tr key={workload.id}>
                    <td>
                      <span className="table-workload-name">{workload.name || "Unnamed workload"}</span>
                      <span className="table-workload-detail">{result.currentModel.name}</span>
                    </td>
                    <td>{TASK_LABELS[workload.task]}<span className="table-workload-detail">{QUALITY_LABELS[workload.qualityRequirement]}</span></td>
                    <td>{count(workload.requests)}</td>
                    <td className="table-cost">{currency(result.currentMonthlyUsd)}</td>
                    <td className="table-cost">{currency(result.meterlineSimulatedMonthlyUsd)}<span className="table-workload-detail">includes assumed Meterline scenario</span></td>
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
            <span>Saved locally after edits</span>
          </div>
        </div>

        <div className="optimization-results" aria-label="Per-workload optimization details">
          {rows.map(({ workload, result, recommendation }) => (
            <article className="optimization-card" key={`${workload.id}-results`}>
              <section className="workload-recommendation" aria-label={`Recommendation for ${workload.name || "unnamed workload"}`}>
                <p className="eyebrow">DETERMINISTIC RECOMMENDATION</p>
                <h4>{recommendation.action === "switch" ? `Consider ${recommendation.model.name}` : recommendation.action === "keep" ? "Keep the current model" : "Review model availability"}</h4>
                <p>{recommendation.reason}</p>
                <small>Model-only monthly estimate: {currency(recommendation.model.monthlyCostUsd)}. It excludes routing, caching, batch, and Meterline scenario savings.</small>
              </section>
              <div className="optimization-card-heading">
                <div><p className="eyebrow">OPTIMIZATION ESTIMATE</p><h3>{workload.name || "Unnamed workload"}</h3></div>
                <strong>{currency(result.annualSavingsUsd)} annual savings</strong>
              </div>
              <div className="lever-grid">
                <div><span>Model choice</span><strong>{currency(result.savings.modelDowngrade)}</strong><small>monthly</small></div>
                <div><span>Routing</span><strong>{currency(result.savings.routing)}</strong><small>monthly</small></div>
                <div><span>Prompt caching</span><strong>{currency(result.savings.caching)}</strong><small>monthly</small></div>
                <div><span>Batch</span><strong>{currency(result.savings.batching)}</strong><small>monthly</small></div>
                <div><span>Meterline assumption</span><strong>{currency(result.savings.meterline)}</strong><small>monthly</small></div>
              </div>
              <p className="optimization-summary">Provider estimate: {currency(result.providerOptimizedMonthlyUsd)}/month · with Meterline scenario: {currency(result.meterlineSimulatedMonthlyUsd)}/month · current: {currency(result.currentMonthlyUsd)}/month</p>
              <h4>Top model alternatives</h4>
              <p className="alternative-note">Sorted by estimated model-only monthly cost. Task-fit tiers are catalogue estimates, not measured quality guarantees.</p>
              {result.alternatives.length ? (
                <ol className="alternative-list">
                  {result.alternatives.slice(0, 3).map((alternative) => {
                    const fitChange = alternative.qualityScore - result.currentModel.qualityScore;
                    const tradeoff = fitChange > 0
                      ? "Higher catalogue task-fit than current model."
                      : fitChange < 0
                        ? "Lower catalogue task-fit, but still meets your selected tier."
                        : "Same catalogue task-fit as current model.";
                    return (
                    <li key={alternative.modelId}>
                      <span><strong>{alternative.name}</strong><small>{PROVIDER_LABELS[alternative.provider as keyof typeof PROVIDER_LABELS]} · {qualityTierLabel(alternative.qualityScore)} task-fit ({alternative.qualityScore}/3) · input ${alternative.inputUsdPerMillion}/M · output ${alternative.outputUsdPerMillion}/M</small><small>{tradeoff}</small></span>
                      <strong>{currency(alternative.monthlyCostUsd)}<small>/month model-only estimate</small></strong>
                    </li>
                    );
                  })}
                </ol>
              ) : <p className="editor-note">No different catalogue model meets this task’s selected quality floor.</p>}
              {result.warnings.map((warning) => <p className="optimization-warning" key={warning}>{warning}</p>)}
            </article>
          ))}
        </div>

        <LeadCapture workloads={workloads} intent={leadIntent} onIntentChange={setLeadIntent} />

        {draft && (
          <form className="editor-card" onSubmit={saveWorkload} aria-labelledby="editor-title">
            <div className="editor-heading">
              <div><p className="eyebrow">WORKLOAD DETAILS</p><h3 id="editor-title">{editingId ? "Edit workload" : "Add workload"}</h3></div>
              <button className="icon-close" type="button" onClick={() => { setDraft(null); setEditingId(null); }} aria-label="Close editor">×</button>
            </div>
            <div className="editor-grid">
              <label className="field field-full"><span>Workload name</span><input value={draft.name} maxLength={80} onChange={(event) => updateDraft("name", event.target.value)} /></label>
              <label className="field"><span>Current model</span>
                <select value={draft.modelId} onChange={(event) => updateDraft("modelId", event.target.value)}>
                  {Object.entries(PROVIDER_LABELS).map(([provider, label]) => (
                    <optgroup label={label} key={provider}>
                      {MODEL_PRICING.filter((model) => model.provider === provider).map((model) => (
                        <option value={model.id} key={model.id}>{model.name} — ${model.inputUsdPerMillion}/M in · ${model.outputUsdPerMillion}/M out</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
              <label className="field"><span>Task type</span>
                <select value={draft.task} onChange={(event) => updateDraft("task", event.target.value as WorkloadTask)}>
                  {Object.entries(TASK_LABELS).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
                </select>
              </label>
              <label className="field"><span>Minimum quality</span>
                <select value={draft.qualityRequirement} onChange={(event) => updateDraft("qualityRequirement", event.target.value as QualityRequirement)}>
                  {Object.entries(QUALITY_LABELS).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
                </select>
              </label>
              <label className="field"><span>Requests per month</span><input type="number" min="0" step="1" value={draft.requests} onChange={(event) => updateDraft("requests", Math.max(0, Number(event.target.value) || 0))} /></label>
              <label className="field"><span>Average input tokens / request</span><input type="number" min="0" step="1" value={draft.inputTokens} onChange={(event) => updateDraft("inputTokens", Math.max(0, Number(event.target.value) || 0))} /></label>
              <label className="field"><span>Average output tokens / request</span><input type="number" min="0" step="1" value={draft.outputTokens} onChange={(event) => updateDraft("outputTokens", Math.max(0, Number(event.target.value) || 0))} /></label>
              <label className="field"><span>Repeated prompt prefix share (%)</span><input type="number" min="0" max="100" step="1" value={Math.round(draft.repeatedPrefixShare * 100)} onChange={(event) => updateDraft("repeatedPrefixShare", Math.min(100, Math.max(0, Number(event.target.value) || 0)) / 100)} /></label>
              <label className="field"><span>Batch-eligible requests (%)</span><input type="number" min="0" max="100" step="1" value={Math.round(draft.batchEligibleShare * 100)} onChange={(event) => updateDraft("batchEligibleShare", Math.min(100, Math.max(0, Number(event.target.value) || 0)) / 100)} /></label>
              <label className="field"><span>Route to lowest suitable model (%)</span><input type="number" min="0" max="100" step="1" value={Math.round(draft.routedRequestShare * 100)} onChange={(event) => updateDraft("routedRequestShare", Math.min(100, Math.max(0, Number(event.target.value) || 0)) / 100)} /></label>
            </div>
            <p className="editor-note">Routing is an explicit scenario assumption, defaulting to 80% on the lowest-cost model that meets the quality floor. Cache estimates assume warm cache reads; batch and cache request shares are kept separate to avoid double-counting.</p>
            <p className="editor-note">Models at the high tier require task fit 3/3, balanced requires 2/3, and economy requires 1/3. These documented planning bands are not a quality guarantee.</p>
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
