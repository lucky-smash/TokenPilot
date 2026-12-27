"use client";

import { useState } from "react";

export default function ReportShareControls({ reportUrl }: { reportUrl: string }) {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(reportUrl);
  const encodedText = encodeURIComponent("My TokenPilot LLM workload cost estimate");

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(reportUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <nav className="report-share-controls" aria-label="Share this report">
      <span>Share this estimate</span>
      <button type="button" onClick={copyLink}>{copied ? "Link copied" : "Copy link"}</button>
      <a href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`} target="_blank" rel="noopener noreferrer">Share on X</a>
      <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`} target="_blank" rel="noopener noreferrer">Share on LinkedIn</a>
      <span className="sr-only" aria-live="polite">{copied ? "Report link copied to clipboard." : ""}</span>
    </nav>
  );
}
