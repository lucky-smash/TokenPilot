"use client";

import { useState } from "react";
import { INITIAL_MODEL_PRICING } from "@/data/pricing";
import { calculateWorkloadCost } from "@/lib/cost";

const syntheticWorkload = {
  name: "Website audit / ticket triage (synthetic example)",
  requests: 10_000,
  inputTokens: 5_000,
  outputTokens: 1_000,
};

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
  const [name, setName] = useState(syntheticWorkload.name);
  const [requests, setRequests] = useState(syntheticWorkload.requests);
  const [inputTokens, setInputTokens] = useState(syntheticWorkload.inputTokens);
  const [outputTokens, setOutputTokens] = useState(syntheticWorkload.outputTokens);
  const [inputPrice, setInputPrice] = useState<number>(INITIAL_MODEL_PRICING.inputUsdPerMillion);
  const [outputPrice, setOutputPrice] = useState<number>(INITIAL_MODEL_PRICING.outputUsdPerMillion);

  const estimate = calculateWorkloadCost({
    monthlyRequests: requests,
    inputTokensPerRequest: inputTokens,
    outputTokensPerRequest: outputTokens,
    inputUsdPerMillion: inputPrice,
    outputUsdPerMillion: outputPrice,
  });

  return (
    <section className="calculator-section" id="calculator" aria-labelledby="calculator-title">
      <div className="calculator-heading">
        <div>
          <p className="eyebrow">Day 1 workload estimate</p>
          <h2 id="calculator-title">Start with the tokens you use.</h2>
          <p>Enter one workload line to see its list-price token cost. You can edit every input, including the model’s rates.</p>
        </div>
        <span className="building-badge"><span className="status-dot" /> First calculator</span>
      </div>

      <div className="calculator-grid">
        <form className="workload-form" aria-label="Manual workload cost inputs" onSubmit={(event) => event.preventDefault()}>
          <label className="field field-wide">
            <span>Workload name</span>
            <input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} />
          </label>

          <div className="field-section-label">Monthly usage</div>
          <label className="field">
            <span>Requests per month</span>
            <input type="number" min="0" step="1" inputMode="numeric" value={requests} onChange={(event) => setRequests(Math.max(0, Number(event.target.value) || 0))} />
          </label>
          <label className="field">
            <span>Average input tokens per request</span>
            <input type="number" min="0" step="1" inputMode="numeric" value={inputTokens} onChange={(event) => setInputTokens(Math.max(0, Number(event.target.value) || 0))} />
          </label>
          <label className="field">
            <span>Average output tokens per request</span>
            <input type="number" min="0" step="1" inputMode="numeric" value={outputTokens} onChange={(event) => setOutputTokens(Math.max(0, Number(event.target.value) || 0))} />
          </label>

          <div className="field-section-label pricing-label">Current model pricing <span>USD per 1M tokens</span></div>
          <p className="model-source">Preset: {INITIAL_MODEL_PRICING.provider} {INITIAL_MODEL_PRICING.model} · {INITIAL_MODEL_PRICING.mode}</p>
          <label className="field">
            <span>Input price / 1M</span>
            <input type="number" min="0" step="0.01" inputMode="decimal" value={inputPrice} onChange={(event) => setInputPrice(Math.max(0, Number(event.target.value) || 0))} />
          </label>
          <label className="field">
            <span>Output price / 1M</span>
            <input type="number" min="0" step="0.01" inputMode="decimal" value={outputPrice} onChange={(event) => setOutputPrice(Math.max(0, Number(event.target.value) || 0))} />
          </label>
          <p className="pricing-source-note field-wide">
            Preset price checked {INITIAL_MODEL_PRICING.checkedOn}. <a href={INITIAL_MODEL_PRICING.sourceUrl} target="_blank" rel="noreferrer">Official OpenAI pricing ↗</a>
          </p>
        </form>

        <aside className="estimate-card" aria-live="polite" aria-label="Calculated workload cost">
          <p className="estimate-kicker">ESTIMATED TOKEN COST</p>
          <p className="estimate-name">{name || "Unnamed workload"}</p>
          <strong className="estimate-total">{formatCurrency(estimate.monthlyTotalUsd)}<span> / month</span></strong>
          <p className="estimate-annual">{formatCurrency(estimate.annualTotalUsd)} annualized at the same usage</p>
          <div className="estimate-breakdown">
            <div><span>Input</span><strong>{formatCurrency(estimate.monthlyInputCostUsd)}</strong><small>{formatTokens(estimate.monthlyInputTokens)} tokens</small></div>
            <div><span>Output</span><strong>{formatCurrency(estimate.monthlyOutputCostUsd)}</strong><small>{formatTokens(estimate.monthlyOutputTokens)} tokens</small></div>
          </div>
          <p className="estimate-assumption">This is a synthetic planning example, not Audaitly or SolutionBowl usage. It counts standard input/output token charges only; retries, tools, images, discounts, caching, and infrastructure are excluded.</p>
          <button className="reset-button" type="button" onClick={() => {
            setName(syntheticWorkload.name);
            setRequests(syntheticWorkload.requests);
            setInputTokens(syntheticWorkload.inputTokens);
            setOutputTokens(syntheticWorkload.outputTokens);
            setInputPrice(INITIAL_MODEL_PRICING.inputUsdPerMillion);
            setOutputPrice(INITIAL_MODEL_PRICING.outputUsdPerMillion);
          }}>Reset synthetic example</button>
        </aside>
      </div>
    </section>
  );
}
