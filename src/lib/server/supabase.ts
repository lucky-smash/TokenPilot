import "server-only";

export class SupabaseConfigurationError extends Error {
  constructor() {
    super("Supabase server configuration is missing or invalid.");
    this.name = "SupabaseConfigurationError";
  }
}

function getConfig(): { url: string; apiKey: string } {
  const rawUrl = process.env.SUPABASE_URL;
  const apiKey = process.env.SUPABASE_SECRET_KEY;
  if (!rawUrl || !apiKey || !apiKey.startsWith("sb_secret_")) throw new SupabaseConfigurationError();

  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.hostname !== "localhost" && parsed.hostname !== "127.0.0.1") {
      throw new SupabaseConfigurationError();
    }
    return { url: parsed.toString().replace(/\/$/, ""), apiKey };
  } catch {
    throw new SupabaseConfigurationError();
  }
}

function headers(apiKey: string): HeadersInit {
  return {
    apikey: apiKey,
    "content-type": "application/json",
  };
}

export async function supabaseRpc(name: string, parameters: Record<string, unknown>): Promise<unknown> {
  const { url, apiKey } = getConfig();
  const response = await fetch(`${url}/rest/v1/rpc/${encodeURIComponent(name)}`, {
    method: "POST",
    headers: headers(apiKey),
    body: JSON.stringify(parameters),
    cache: "no-store",
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error("Supabase RPC request failed.");
  if (response.status === 204) return null;
  return response.json() as Promise<unknown>;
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
