import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { isPublicReportSnapshot } from "@/lib/lead";
import { getPublicReportSnapshot } from "@/lib/server/supabase";

export const runtime = "nodejs";
export const alt = "TokenPilot estimated annual LLM API savings report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function formatSavings(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default async function OpenGraphImage({ params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(reportId)) notFound();

  let snapshot: unknown;
  try {
    snapshot = await getPublicReportSnapshot(reportId);
  } catch {
    notFound();
  }
  if (!isPublicReportSnapshot(snapshot)) notFound();

  const savings = formatSavings(snapshot.totals.estimatedAnnualSavingsUsd);
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        padding: "72px 80px",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#fbfcfb",
        color: "#101411",
        fontFamily: "Arial, sans-serif",
        border: "18px solid #d9f4e4",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 32, fontWeight: 700 }}>
        <div style={{ display: "flex", width: 48, height: 48, alignItems: "center", justifyContent: "center", borderRadius: 16, backgroundColor: "#0b6b42", color: "white" }}>T</div>
        TokenPilot
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", color: "#4b6356", fontSize: 24, letterSpacing: 4 }}>ESTIMATED ANNUAL LLM API SAVINGS</div>
        <div style={{ display: "flex", color: "#087443", fontSize: 88, fontWeight: 750 }}>{savings}</div>
        <div style={{ display: "flex", color: "#526158", fontSize: 26 }}>A deterministic workload cost estimate · Savings are not guaranteed</div>
      </div>
      <div style={{ display: "flex", color: "#65746a", fontSize: 20 }}>Shared TokenPilot report · Meterline is a fictional assignment scenario</div>
    </div>,
    size,
  );
}
