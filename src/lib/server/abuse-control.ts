import "server-only";
import { createHmac } from "node:crypto";
import { DAILY_LLM_CAP_MICROS, MAX_GEMINI_REQUEST_RESERVATION_MICROS } from "../llm-budget";
import { supabaseRpc } from "./supabase";

export class AbuseControlConfigurationError extends Error {
  constructor() {
    super("Shared abuse controls are not configured.");
    this.name = "AbuseControlConfigurationError";
  }
}

function hashRequestIp(request: Request): string {
  const secret = process.env.RATE_LIMIT_HMAC_SECRET;
  if (!secret || secret.length < 32) throw new AbuseControlConfigurationError();
  const forwarded = request.headers.get("x-vercel-forwarded-for") ?? request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip")?.trim() || "unknown";
  return createHmac("sha256", secret).update(ip.slice(0, 128)).digest("hex");
}

export async function consumeApiRateLimit(
  request: Request,
  scope: "workload_intake" | "report_submit",
  windowSeconds: number,
  limit: number,
): Promise<boolean> {
  const allowed = await supabaseRpc("consume_api_rate_limit", {
    p_scope: scope,
    p_subject_hash: hashRequestIp(request),
    p_window_seconds: windowSeconds,
    p_limit: limit,
  });
  return allowed === true;
}

/** Atomically reserve the full conservative per-request ceiling in Supabase. */
export async function reserveDailyLlmRequest(): Promise<boolean> {
  const allowed = await supabaseRpc("reserve_daily_llm_budget", {
    p_cost_micros: MAX_GEMINI_REQUEST_RESERVATION_MICROS,
    p_cap_micros: DAILY_LLM_CAP_MICROS,
  });
  return allowed === true;
}
