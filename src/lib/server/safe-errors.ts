export type SupabaseConfigurationIssue =
  | "url_missing"
  | "url_invalid"
  | "url_unsupported_protocol"
  | "secret_key_missing"
  | "secret_key_format_invalid";

export type SupabaseRpcFailure = "http" | "network" | "timeout" | "invalid_json";

export class SupabaseConfigurationError extends Error {
  readonly issue: SupabaseConfigurationIssue;

  constructor(issue: SupabaseConfigurationIssue) {
    super("Supabase server configuration is missing or invalid.");
    this.name = "SupabaseConfigurationError";
    this.issue = issue;
  }
}

export class SupabaseRpcError extends Error {
  readonly failure: SupabaseRpcFailure;
  readonly statusCode?: number;

  constructor(failure: SupabaseRpcFailure, statusCode?: number) {
    super("Supabase RPC request failed.");
    this.name = "SupabaseRpcError";
    this.failure = failure;
    this.statusCode = statusCode;
  }
}

export class AbuseControlConfigurationError extends Error {
  constructor() {
    super("Shared abuse controls are not configured.");
    this.name = "AbuseControlConfigurationError";
  }
}

export type SafeReportGateDiagnostic = {
  category: string;
  statusCode?: number;
};

export function classifyReportGateFailure(error: unknown): SafeReportGateDiagnostic {
  if (error instanceof AbuseControlConfigurationError) {
    return { category: "hmac_secret_missing_or_too_short" };
  }
  if (error instanceof SupabaseConfigurationError) {
    return { category: `supabase_config_${error.issue}` };
  }
  if (error instanceof SupabaseRpcError) {
    return {
      category: `rate_limit_rpc_${error.failure}`,
      ...(error.statusCode === undefined ? {} : { statusCode: error.statusCode }),
    };
  }
  return { category: "unexpected_rate_limit_error" };
}
