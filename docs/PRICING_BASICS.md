# LLM Token Pricing — Day 1 Notes

## The basic idea

Text API charges are often listed in US dollars per one million tokens. Input tokens are the prompt/context sent to the model. Output tokens are the model's response. The two token totals use separate rates, so calculate them separately and then add them.

```text
monthly input tokens  = requests per month × average input tokens per request
monthly output tokens = requests per month × average output tokens per request

input cost  = monthly input tokens  ÷ 1,000,000 × input dollars per million
output cost = monthly output tokens ÷ 1,000,000 × output dollars per million
monthly token cost = input cost + output cost
annualized baseline = monthly token cost × 12
```

## Worked synthetic website-audit example

This is an illustrative workload only; it is not Audaitly or SolutionBowl usage.

- 10,000 audit/ticket-triage requests per month
- 5,000 input tokens and 1,000 output tokens per request
- OpenAI `gpt-6.1-terra`, Standard short-context rates checked on 2026-12-22: $1 input and $5 output per 1M tokens
- Input: 10,000 × 5,000 = 50M tokens; 50 × $1 = **$50/month**
- Output: 10,000 × 1,000 = 10M tokens; 10 × $5 = **$50/month**
- Combined token estimate: **$100/month**, or **$1,200 annualized** if volume and prices stay constant

The estimate covers only standard input/output token charges. It omits retries, tools, images, cache behavior, batch processing, discounts, taxes, and infrastructure. Real totals should use actual usage and the correct provider/model/service tier. Prices can change, so record the source and check date.

## What the first calculator demonstrates

`src/lib/cost.ts` contains the small deterministic calculation, `src/data/pricing.ts` keeps the checked price preset separate, and `src/app/workload-calculator.tsx` collects editable workload values and displays the result. The calculator handles one line only; multi-workload input and optimization levers remain future work.
