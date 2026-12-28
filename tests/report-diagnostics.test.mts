import assert from "node:assert/strict";
import test from "node:test";
import {
  AbuseControlConfigurationError,
  classifyReportGateFailure,
  SupabaseConfigurationError,
  SupabaseRpcError,
} from "../src/lib/server/safe-errors.ts";

test("report gate diagnostics classify HMAC configuration without exposing its value", () => {
  assert.deepEqual(
    classifyReportGateFailure(new AbuseControlConfigurationError()),
    { category: "hmac_secret_missing_or_too_short" },
  );
});

test("report gate diagnostics distinguish URL and secret-key configuration issues", () => {
  const issues = [
    "url_missing",
    "url_invalid",
    "url_unsupported_protocol",
    "secret_key_missing",
    "secret_key_format_invalid",
  ] as const;
  for (const issue of issues) {
    assert.deepEqual(
      classifyReportGateFailure(new SupabaseConfigurationError(issue)),
      { category: `supabase_config_${issue}` },
    );
  }
});

test("report gate diagnostics separate rate-limit RPC HTTP, network, timeout, and response failures", () => {
  assert.deepEqual(classifyReportGateFailure(new SupabaseRpcError("http", 403)), {
    category: "rate_limit_rpc_http",
    statusCode: 403,
  });
  for (const failure of ["network", "timeout", "invalid_json"] as const) {
    assert.deepEqual(classifyReportGateFailure(new SupabaseRpcError(failure)), {
      category: `rate_limit_rpc_${failure}`,
    });
  }
});

test("unexpected report gate errors do not include messages or sensitive values", () => {
  assert.deepEqual(
    classifyReportGateFailure(new Error("sensitive provider response")),
    { category: "unexpected_rate_limit_error" },
  );
});
