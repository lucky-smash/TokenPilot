import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { consumeApiRateLimit } from "@/lib/server/abuse-control";
import { classifyReportGateFailure } from "@/lib/server/safe-errors";
import { SupabaseConfigurationError, supabaseRpc } from "@/lib/server/supabase";
import { sendTransactionalReportEmail } from "@/lib/server/resend";
import { createPublicReportSnapshot, validateLeadSubmission } from "@/lib/lead";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 64_000;

function errorResponse(status: number, code: string, message: string) {
  return NextResponse.json({ error: { code, message } }, { status });
}

function getReportBaseUrl(): string | null {
  const raw = process.env.REPORT_BASE_URL;
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") return null;
    return url.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  let ipAllowed: boolean;
  try {
    ipAllowed = await consumeApiRateLimit(request, "report_submit", 3600, 5);
  } catch (error) {
    const diagnostic = classifyReportGateFailure(error);
    console.error("report_rate_limit_gate_failed", diagnostic);
    return errorResponse(503, "shared_limits_unavailable", "Secure report submission is temporarily unavailable.");
  }
  if (!ipAllowed) return errorResponse(429, "rate_limited", "Too many report requests from this address. Try again later.");

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return errorResponse(400, "invalid_request", "The report request could not be read.");
  }
  if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
    return errorResponse(413, "request_too_large", "The report request is too large.");
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return errorResponse(400, "invalid_request", "Check the report form fields and try again.");
  }
  const validation = validateLeadSubmission(body);
  if (!validation.ok) {
    return errorResponse(400, validation.code, validation.message);
  }
  const reportBaseUrl = getReportBaseUrl();
  if (!reportBaseUrl) {
    return errorResponse(503, "report_link_unavailable", "The public report URL is not configured yet.");
  }

  const reportId = randomUUID();
  const reportUrl = `${reportBaseUrl}/r/${reportId}`;
  const snapshot = createPublicReportSnapshot(validation.value.workloads);
  try {
    await supabaseRpc("create_report_with_lead", {
      p_report_id: reportId,
      p_snapshot: snapshot,
      p_email: validation.value.email,
      p_company: validation.value.company,
      p_role: validation.value.role,
      p_monthly_spend_band: validation.value.monthlySpendBand,
      p_intent: validation.value.intent,
      p_consent: validation.value.consent,
    });
  } catch (error) {
    if (error instanceof SupabaseConfigurationError) {
      return errorResponse(503, "storage_unavailable", "Report storage is not configured yet.");
    }
    return errorResponse(503, "storage_unavailable", "The report could not be saved. No email was sent.");
  }

  try {
    const email = await sendTransactionalReportEmail(
      validation.value.email,
      reportUrl,
      snapshot.totals.estimatedAnnualSavingsUsd,
    );
    if (!email.configured) {
      return NextResponse.json({
        reportId,
        reportUrl,
        persisted: true,
        emailAccepted: false,
        message: "The report was saved, but email sending is not configured. Open or copy the report link below.",
      }, { status: 202 });
    }
    if (!email.accepted) {
      return NextResponse.json({
        reportId,
        reportUrl,
        persisted: true,
        emailAccepted: false,
        message: "The report was saved, but the email provider did not accept the message. Open or copy the report link below.",
      }, { status: 202 });
    }
    return NextResponse.json({
      reportId,
      reportUrl,
      persisted: true,
      emailAccepted: true,
      message: validation.value.intent === "price_alert"
        ? "Your report was saved and the email request was accepted. Your price-alert interest is recorded; automated monitoring is not live yet."
        : "Your report was saved and the email request was accepted.",
    });
  } catch {
    return NextResponse.json({
      reportId,
      reportUrl,
      persisted: true,
      emailAccepted: false,
      message: "The report was saved, but email delivery could not be confirmed. Open or copy the report link below.",
    }, { status: 202 });
  }
}
