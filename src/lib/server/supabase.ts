import "server-only";
import { SupabaseConfigurationError, SupabaseRpcError } from "./safe-errors";

export { SupabaseConfigurationError } from "./safe-errors";

function getConfig(): { url: string; apiKey: string } {
  const rawUrl = process.env.SUPABASE_URL;
  const apiKey = process.env.SUPABASE_SECRET_KEY;
  if (!rawUrl) throw new SupabaseConfigurationError("url_missing");

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new SupabaseConfigurationError("url_invalid");
  }
  if (parsed.protocol !== "https:" && parsed.hostname !== "localhost" && parsed.hostname !== "127.0.0.1") {
    throw new SupabaseConfigurationError("url_unsupported_protocol");
  }
  if (!apiKey) throw new SupabaseConfigurationError("secret_key_missing");
  if (!apiKey.startsWith("sb_secret_")) throw new SupabaseConfigurationError("secret_key_format_invalid");
  return { url: parsed.toString().replace(/\/$/, ""), apiKey };
}

function headers(apiKey: string): HeadersInit {
  return {
    apikey: apiKey,
    "content-type": "application/json",
  };
}

export async function supabaseRpc(name: string, parameters: Record<string, unknown>): Promise<unknown> {
  const { url, apiKey } = getConfig();
  let response: Response;
  try {
    response = await fetch(`${url}/rest/v1/rpc/${encodeURIComponent(name)}`, {
      method: "POST",
      headers: headers(apiKey),
      body: JSON.stringify(parameters),
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
  } catch (error) {
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    throw new SupabaseRpcError(timedOut ? "timeout" : "network");
  }
  if (!response.ok) throw new SupabaseRpcError("http", response.status);
  if (response.status === 204) return null;
  try {
    return await response.json() as unknown;
  } catch {
    throw new SupabaseRpcError("invalid_json", response.status);
  }
}

export async function getPublicReportSnapshot(reportId: string): Promise<unknown | null> {
  const { url, apiKey } = getConfig();
  const query = new URLSearchParams({ select: "snapshot", id: `eq.${reportId}`, limit: "1" });
  const response = await fetch(`${url}/rest/v1/report_snapshots?${query}`, {
    method: "GET",
    headers: headers(apiKey),
    cache: "no-store",
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error("Supabase report lookup failed.");
  const rows: unknown = await response.json();
  if (!Array.isArray(rows) || !rows[0] || typeof rows[0] !== "object") return null;
  const snapshot = (rows[0] as Record<string, unknown>).snapshot;
  return snapshot && typeof snapshot === "object" && !Array.isArray(snapshot) ? snapshot : null;
}
