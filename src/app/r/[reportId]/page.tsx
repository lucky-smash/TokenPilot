import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isPublicReportSnapshot } from "@/lib/lead";
import { getPublicReportSnapshot, SupabaseConfigurationError } from "@/lib/server/supabase";
import { TASK_LABELS } from "@/data/pricing";
import ReportShareControls from "./share-controls";

export const dynamic = "force-dynamic";

function currency(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(amount);
}

const DEFAULT_METADATA: Metadata = {
  title: "Shared cost report | TokenPilot",
  description: "A public TokenPilot workload cost estimate.",
  robots: { index: false, follow: true },
};

function validReportId(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function getPublicReportUrl(reportId: string): string {
  const path = `/r/${reportId}`;
  const configuredBase = process.env.REPORT_BASE_URL;
  if (!configuredBase) return path;
  try {
    const base = new URL(configuredBase);
    if (base.protocol !== "https:" && base.hostname !== "localhost" && base.hostname !== "127.0.0.1") return path;
    return new URL(path, base).toString();
  } catch {
    return path;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ reportId: string }> }): Promise<Metadata> {
  const { reportId } = await params;
  if (!validReportId(reportId)) return DEFAULT_METADATA;

  try {
    const value = await getPublicReportSnapshot(reportId);
    if (!isPublicReportSnapshot(value)) return DEFAULT_METADATA;
    const savings = currency(value.totals.estimatedAnnualSavingsUsd);
    const title = `${savings} estimated annual savings | TokenPilot`;
    const description = `A deterministic LLM workload estimate with ${savings} in estimated annual savings. Estimates are not guarantees.`;
    const url = getPublicReportUrl(reportId);
    const image = `${url.replace(/\/$/, "")}/opengraph-image`;
    return {
      title,
      description,
      alternates: { canonical: url },
      openGraph: {
        type: "website",
        url,
        title,
        description,
        siteName: "TokenPilot",
        images: [{ url: image, width: 1200, height: 630, alt: `TokenPilot report with ${savings} estimated annual savings` }],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [image],
      },
      robots: { index: true, follow: true },
    };
  } catch {
    return DEFAULT_METADATA;
  }
}

function count(amount: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount);
}

export default async function PublicReportPage({ params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  if (!validReportId(reportId)) notFound();

  let rawSnapshot: unknown;
  try {
    rawSnapshot = await getPublicReportSnapshot(reportId);
  } catch (error) {
    if (error instanceof SupabaseConfigurationError) {
      return <main className="public-report-page"><div className="public-report-card"><p className="eyebrow">REPORT STORAGE NOT CONFIGURED</p><h1>This report is temporarily unavailable.</h1><p>TokenPilot needs its server-side report store configured before public report links can be opened.</p></div></main>;
    }
    return <main className="public-report-page"><div className="public-report-card"><p className="eyebrow">REPORT UNAVAILABLE</p><h1>This report could not be loaded.</h1><p>Try again later. No lead contact information is displayed on this page.</p></div></main>;
  }
  if (!rawSnapshot) notFound();
  if (!isPublicReportSnapshot(rawSnapshot)) {
    return <main className="public-report-page"><div className="public-report-card"><p className="eyebrow">REPORT UNAVAILABLE</p><h1>This report has invalid saved data.</h1><p>Contact information is not displayed on this page.</p></div></main>;
  }

  return (
    <main className="public-report-page">
      <div className="public-report-shell">
        <header className="public-report-header">
          <Link href="/" className="brand" aria-label="TokenPilot home">
            <span className="brand-mark" aria-hidden="true">T</span>
            <span>TokenPilot</span>
          </Link>
          <span className="public-report-badge">Shared estimate</span>
        </header>
        <ReportShareControls reportUrl={getPublicReportUrl(reportId)} />
        <section className="public-report-card" aria-labelledby="report-title">
          <p className="eyebrow">DETERMINISTIC COST ESTIMATE</p>
          <h1 id="report-title">Your LLM workload report</h1>
          <p className="public-report-intro">Generated {new Date(rawSnapshot.createdAt).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" })}. Estimates use the saved workload inputs and listed provider prices.</p>
          <div className="public-report-totals">
            <article><span>Current monthly</span><strong>{currency(rawSnapshot.totals.currentMonthlyUsd)}</strong></article>
            <article><span>Provider optimized</span><strong>{currency(rawSnapshot.totals.providerOptimizedMonthlyUsd)}</strong></article>
            <article><span>With fictional Meterline scenario</span><strong>{currency(rawSnapshot.totals.meterlineSimulatedMonthlyUsd)}</strong></article>
            <article><span>Estimated annual savings</span><strong>{currency(rawSnapshot.totals.estimatedAnnualSavingsUsd)}</strong></article>
          </div>
          <div className="public-report-workloads">
            {rawSnapshot.workloads.map((workload) => (
              <article className="public-report-workload" key={workload.label}>
                <div className="public-report-workload-heading"><div><p className="eyebrow">{workload.label}</p><h2>{workload.modelName}</h2></div><span>{workload.provider}</span></div>
                <dl>
                  <div><dt>Task</dt><dd>{TASK_LABELS[workload.task]}</dd></div>
                  <div><dt>Quality tier</dt><dd>{workload.qualityRequirement}</dd></div>
                  <div><dt>Requests/month</dt><dd>{count(workload.requestsPerMonth)}</dd></div>
                  <div><dt>Average tokens/request</dt><dd>{count(workload.averageInputTokens)} input · {count(workload.averageOutputTokens)} output</dd></div>
                  <div><dt>Current/month</dt><dd>{currency(workload.currentMonthlyUsd)}</dd></div>
                  <div><dt>Provider optimized/month</dt><dd>{currency(workload.providerOptimizedMonthlyUsd)}</dd></div>
                  <div><dt>Meterline scenario/month</dt><dd>{currency(workload.meterlineSimulatedMonthlyUsd)}</dd></div>
                </dl>
              </article>
            ))}
          </div>
          <p className="public-report-disclaimer">Savings are estimates, not guarantees. Meterline is fictional and its 20% committed-capacity discount is an assignment assumption, not a provider offer. This public report excludes email, company, role, and spend-band details.</p>
        </section>
      </div>
    </main>
  );
}
