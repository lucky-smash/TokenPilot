export const DAILY_LLM_CAP_MICROS = 5_000_000;
export const MAX_GEMINI_REQUEST_RESERVATION_MICROS = 500_000;

// Google documents 1,048,576 input and 65,536 output tokens for Gemini 3.5
// Flash-Lite. Current standard rates are $0.30/$2.50 per million tokens.
// The $0.50 reservation rounds above the computed worst-case $0.4784128.
export const GEMINI_WORST_CASE_REQUEST_USD =
  (1_048_576 * 0.3 + 65_536 * 2.5) / 1_000_000;

export function canReserveDailyLlmBudget(usedMicros: number, requestMicros: number): boolean {
  return Number.isSafeInteger(usedMicros) && Number.isSafeInteger(requestMicros) &&
    usedMicros >= 0 && requestMicros > 0 && usedMicros + requestMicros <= DAILY_LLM_CAP_MICROS;
}
