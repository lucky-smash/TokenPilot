import "server-only";

export type ReportEmailResult =
  | { configured: false }
  | { configured: true; accepted: boolean; id?: string };

export async function sendTransactionalReportEmail(
  recipient: string,
  reportUrl: string,
  estimatedAnnualSavingsUsd: number,
): Promise<ReportEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) return { configured: false };

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [recipient],
      subject: "Your TokenPilot cost estimate",
      text: [
        "Your TokenPilot workload cost report is ready.",
        "",
        `Estimated annual savings in the assignment scenario: $${estimatedAnnualSavingsUsd.toFixed(2)}. Savings are estimates, not guarantees. Meterline is fictional and its 20% discount is an assignment assumption.`,
        "",
        `Open your report: ${reportUrl}`,
        "",
        "This email was sent because you requested a TokenPilot report. The report link is public; it does not include your email or optional company details.",
      ].join("\n"),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) return { configured: true, accepted: false };

  const payload: unknown = await response.json().catch(() => null);
  const id = payload && typeof payload === "object" && typeof (payload as Record<string, unknown>).id === "string"
    ? (payload as Record<string, unknown>).id as string
    : undefined;
  return { configured: true, accepted: true, id };
}
