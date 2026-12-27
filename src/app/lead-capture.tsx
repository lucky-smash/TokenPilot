"use client";

import { useState } from "react";
import type { LeadIntent } from "@/lib/lead";
import type { Workload } from "@/lib/workload";

interface LeadCaptureProps {
  workloads: Workload[];
  intent: LeadIntent;
  onIntentChange: (intent: LeadIntent) => void;
}

interface SubmitResponse {
  reportUrl?: string;
  persisted?: boolean;
  emailAccepted?: boolean;
  message?: string;
  error?: { message?: string };
}

export default function LeadCapture({ workloads, intent, onIntentChange }: LeadCaptureProps) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [monthlySpendBand, setMonthlySpendBand] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [reportUrl, setReportUrl] = useState<string | null>(null);
  const [emailAccepted, setEmailAccepted] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice(null);
    setReportUrl(null);
    setEmailAccepted(false);
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          company: company || null,
          role: role || null,
          monthlySpendBand: monthlySpendBand || null,
          intent,
          consent,
          workloads,
        }),
      });
      const result = await response.json() as SubmitResponse;
      if (!response.ok && !result.persisted) {
        setNotice(result.error?.message ?? "The report request could not be completed. Try again later.");
        return;
      }
      setNotice(result.message ?? "The report request completed.");
      setReportUrl(result.reportUrl ?? null);
      setEmailAccepted(result.emailAccepted === true);
    } catch {
      setNotice("The report service could not be reached. Your workload remains saved in this browser.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="lead-capture-card" id="lead-capture" aria-labelledby="lead-capture-title">
      <div className="lead-capture-heading">
        <div>
          <p className="eyebrow">SAVE AND SHARE RESULTS</p>
          <h2 id="lead-capture-title">Email yourself this report</h2>
          <p>Report snapshots are public by link. Email and optional business details are stored separately and never included in the public report.</p>
        </div>
        <span className="lead-capture-free-note">No paid service fallback</span>
      </div>
      <form className="lead-capture-form" onSubmit={submit}>
        <label className="field"><span>Email address</span><input type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label className="field"><span>Company <small>optional</small></span><input autoComplete="organization" maxLength={120} value={company} onChange={(event) => setCompany(event.target.value)} /></label>
        <label className="field"><span>Role <small>optional</small></span><input autoComplete="organization-title" maxLength={120} value={role} onChange={(event) => setRole(event.target.value)} /></label>
        <label className="field"><span>Monthly LLM spend <small>optional</small></span>
          <select value={monthlySpendBand} onChange={(event) => setMonthlySpendBand(event.target.value)}>
            <option value="">Choose a band</option>
            <option value="under_50">Under $50</option>
            <option value="50_500">$50–$500</option>
            <option value="500_2000">$500–$2,000</option>
            <option value="2000_plus">Over $2,000</option>
            <option value="prefer_not_to_say">Prefer not to say</option>
          </select>
        </label>
        <label className="field"><span>What should we save?</span>
          <select value={intent} onChange={(event) => onIntentChange(event.target.value as LeadIntent)}>
            <option value="report">Email me the report</option>
            <option value="price_alert">Email the report and record my price-alert interest</option>
          </select>
        </label>
        <label className="lead-consent"><input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span>I understand the link is public to anyone who has it, and I agree to store my email and optional details to deliver this report. Price-alert interest is recorded only if selected; automated monitoring is not live yet.</span></label>
        {workloads.length > 10 && <p className="lead-error" role="alert">Reports currently support up to 10 workloads. Remove some rows before requesting a report.</p>}
        <div className="lead-submit-row">
          <button className="button button-dark" type="submit" disabled={busy || workloads.length > 10}>{busy ? "Saving report…" : intent === "price_alert" ? "Save report and price-alert interest" : "Save report and email link"}</button>
          <small>Submitting stores the report and lead details; email is sent only if Resend accepts it.</small>
        </div>
      </form>
      {notice && <p className={emailAccepted ? "lead-notice lead-notice-success" : "lead-notice"} role="status">{notice}</p>}
      {reportUrl && <p className="report-link-result">Report link: <a href={reportUrl}>{reportUrl}</a></p>}
    </section>
  );
}
