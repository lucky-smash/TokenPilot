"use client";

import { useState } from "react";
import {
  MODEL_PRICING,
  PROVIDER_LABELS,
  TASK_LABELS,
  type QualityRequirement,
  type WorkloadTask,
} from "@/data/pricing";
import {
  MAX_INTAKE_CHARACTERS,
  parseGeminiIntake,
  type ExtractedWorkload,
} from "@/lib/intake";
import type { WorkloadValues } from "@/lib/workload";

const QUALITY_LABELS: Readonly<Record<QualityRequirement, string>> = {
  high: "High — strongest available",
  balanced: "Balanced — capable mid-tier or better",
  economy: "Economy — lowest suitable tier",
};

interface EditableExtraction {
  name: string;
  modelId: string;
  requests: string;
  inputTokens: string;
  outputTokens: string;
  task: string;
  qualityRequirement: string;
  repeatedPrefixPercent: string;
  batchEligiblePercent: string;
  confirmed: boolean;
}

function editable(value: ExtractedWorkload): EditableExtraction {
  return {
    name: value.name ?? "",
    modelId: value.modelId ?? "",
    requests: value.requests === null ? "" : String(value.requests),
    inputTokens: value.inputTokens === null ? "" : String(value.inputTokens),
    outputTokens: value.outputTokens === null ? "" : String(value.outputTokens),
    task: value.task ?? "",
    qualityRequirement: value.qualityRequirement ?? "",
    repeatedPrefixPercent: value.repeatedPrefixShare === null ? "" : String(value.repeatedPrefixShare * 100),
    batchEligiblePercent: value.batchEligibleShare === null ? "" : String(value.batchEligibleShare * 100),
    confirmed: false,
  };
}

function numeric(value: string, max: number): number | null {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 && parsed <= max ? parsed : null;
}

function wholeNumber(value: string, max: number): number | null {
  const parsed = numeric(value, max);
  return parsed !== null && Number.isSafeInteger(parsed) ? parsed : null;
}

export default function IntakePanel({ onSave, onManual }: {
  onSave: (value: WorkloadValues) => void;
  onManual: () => void;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [review, setReview] = useState<EditableExtraction[] | null>(null);

  async function extract(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submittedText = text;
    setMessage("");
    setBusy(true);
    try {
      const response = await fetch("/api/workload-intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: submittedText }),
      });
      const payload: unknown = await response.json();
      if (!response.ok) {
        const error = payload && typeof payload === "object" ? (payload as Record<string, unknown>).error : null;
        const detail = error && typeof error === "object" ? (error as Record<string, unknown>).message : null;
        throw new Error(typeof detail === "string" ? detail : "AI intake failed. You can continue with manual input.");
      }
      const result = parseGeminiIntake(payload, submittedText);
      if (!result) throw new Error("The returned workload data did not pass validation. Use manual input.");
      if (result.classification === "unrelated") {
        setReview(null);
        setMessage("This doesn’t appear to describe an LLM or API workload. Describe how a model or API is used, or continue with manual input.");
        return;
      }
      if (result.classification === "unclear") {
        setReview(null);
        setMessage("I couldn’t tell whether this describes an LLM or API workload. Add a little context, or continue with manual input.");
        return;
      }
      setReview(result.workloads.map(editable));
      setMessage("Review every field before saving. Blank fields were not found in your description.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "AI intake failed. You can continue with manual input.");
      setReview(null);
    } finally {
      setBusy(false);
    }
  }

  function update(index: number, key: keyof EditableExtraction, value: string | boolean) {
    setReview((current) => current?.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item) ?? null);
  }

  function save(index: number) {
    if (!review) return;
    const item = review[index];
    const requests = wholeNumber(item.requests, 1_000_000_000);
    const inputTokens = wholeNumber(item.inputTokens, 1_000_000_000);
    const outputTokens = wholeNumber(item.outputTokens, 1_000_000_000);
    const prefix = numeric(item.repeatedPrefixPercent, 100);
    const batch = numeric(item.batchEligiblePercent, 100);
    if (!item.confirmed || !item.modelId || !item.task || !item.qualityRequirement ||
      requests === null || inputTokens === null || outputTokens === null || prefix === null || batch === null) return;
    onSave({
      name: item.name.trim() || `Workload ${index + 1}`,
      modelId: item.modelId,
      requests,
      inputTokens,
      outputTokens,
      task: item.task as WorkloadTask,
      qualityRequirement: item.qualityRequirement as QualityRequirement,
      repeatedPrefixShare: prefix / 100,
      batchEligibleShare: batch / 100,
      routedRequestShare: 0.8,
    });
    setReview((current) => {
      const remaining = current?.filter((_, itemIndex) => itemIndex !== index) ?? [];
      return remaining.length ? remaining : null;
    });
  }

  return (
    <section className="intake-card" aria-labelledby="intake-title">
      <div className="editor-heading">
        <div><p className="eyebrow">OPTIONAL AI INTAKE</p><h3 id="intake-title">Describe your workload</h3></div>
      </div>
      <p className="intake-privacy"><strong>Privacy:</strong> your description is sent to Google Gemini for extraction. Under Google&apos;s free-tier terms, submitted content may be used to improve Google products and may be read by human reviewers. Do not include personal, confidential, or customer information. AI is optional; manual entry works without it.</p>
      <form onSubmit={extract}>
        <label className="field field-full"><span>Plain-English description <small>Up to {MAX_INTAKE_CHARACTERS.toLocaleString()} characters</small></span>
          <textarea value={text} maxLength={MAX_INTAKE_CHARACTERS} rows={4} onChange={(event) => setText(event.target.value)} placeholder="Example: We run a support bot on a named model, about 40,000 chats a month, averaging 1,200 input and 250 output tokens. Half can wait for batch processing." />
        </label>
        <div className="intake-actions">
          <button className="button button-dark" type="submit" disabled={busy || !text.trim()}>{busy ? "Extracting…" : "Extract workload"}</button>
          <button className="button button-light" type="button" onClick={onManual}>Use manual input</button>
          <span aria-live="polite">{text.length.toLocaleString()} / {MAX_INTAKE_CHARACTERS.toLocaleString()}</span>
        </div>
      </form>
      {message && <p className="intake-message" role="status">{message}</p>}
      {review?.map((item, index) => {
        const requests = wholeNumber(item.requests, 1_000_000_000);
        const inputTokens = wholeNumber(item.inputTokens, 1_000_000_000);
        const outputTokens = wholeNumber(item.outputTokens, 1_000_000_000);
        const prefix = numeric(item.repeatedPrefixPercent, 100);
        const batch = numeric(item.batchEligiblePercent, 100);
        const ready = item.confirmed && Boolean(item.modelId && item.task && item.qualityRequirement) &&
          requests !== null && inputTokens !== null && outputTokens !== null && prefix !== null && batch !== null;
        return (
          <div className="intake-review" key={index}>
            <h4>Review workload {index + 1} <small>Every filled value is an AI inference until you confirm it.</small></h4>
            <div className="editor-grid">
              <label className="field field-full"><span>Workload name {item.name && <small>AI inferred</small>}</span><input value={item.name} maxLength={80} onChange={(event) => update(index, "name", event.target.value)} placeholder="Optional label" /></label>
              <label className="field"><span>Current model {item.modelId && <small>AI inferred</small>}</span><select value={item.modelId} onChange={(event) => update(index, "modelId", event.target.value)}>
                <option value="">Not found — choose a model</option>
                {Object.entries(PROVIDER_LABELS).map(([provider, label]) => <optgroup label={label} key={provider}>{MODEL_PRICING.filter((model) => model.provider === provider).map((model) => <option value={model.id} key={model.id}>{model.name}</option>)}</optgroup>)}
              </select></label>
              <label className="field"><span>Task type {item.task && <small>AI inferred</small>}</span><select value={item.task} onChange={(event) => update(index, "task", event.target.value)}><option value="">Not found — choose a task</option>{Object.entries(TASK_LABELS).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
              <label className="field"><span>Minimum quality {item.qualityRequirement && <small>AI inferred</small>}</span><select value={item.qualityRequirement} onChange={(event) => update(index, "qualityRequirement", event.target.value)}><option value="">Not found — choose a quality</option>{Object.entries(QUALITY_LABELS).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
              <label className="field"><span>Requests per month {item.requests !== "" && <small>AI inferred</small>}</span><input type="number" min="0" step="1" value={item.requests} onChange={(event) => update(index, "requests", event.target.value)} placeholder="Not found — enter value" /></label>
              <label className="field"><span>Average input tokens / request {item.inputTokens !== "" && <small>AI inferred</small>}</span><input type="number" min="0" step="1" value={item.inputTokens} onChange={(event) => update(index, "inputTokens", event.target.value)} placeholder="Not found — enter value" /></label>
              <label className="field"><span>Average output tokens / request {item.outputTokens !== "" && <small>AI inferred</small>}</span><input type="number" min="0" step="1" value={item.outputTokens} onChange={(event) => update(index, "outputTokens", event.target.value)} placeholder="Not found — enter value" /></label>
              <label className="field"><span>Repeated prompt prefix share (%) {item.repeatedPrefixPercent !== "" && <small>AI inferred</small>}</span><input type="number" min="0" max="100" step="any" value={item.repeatedPrefixPercent} onChange={(event) => update(index, "repeatedPrefixPercent", event.target.value)} placeholder="Not found — enter value" /></label>
              <label className="field"><span>Batch-eligible requests (%) {item.batchEligiblePercent !== "" && <small>AI inferred</small>}</span><input type="number" min="0" max="100" step="any" value={item.batchEligiblePercent} onChange={(event) => update(index, "batchEligiblePercent", event.target.value)} placeholder="Not found — enter value" /></label>
            </div>
            <label className="intake-confirm"><input type="checkbox" checked={item.confirmed} onChange={(event) => update(index, "confirmed", event.target.checked)} /> I reviewed and confirm this workload&apos;s values.</label>
            <p className="editor-note">Routing uses the existing documented 80% scenario assumption. You can change it in the saved workload editor.</p>
            <div className="intake-actions"><button className="button button-dark" type="button" disabled={!ready} onClick={() => save(index)}>Save reviewed workload</button><span>Missing facts stay blank until you enter them.</span></div>
          </div>
        );
      })}
    </section>
  );
}
