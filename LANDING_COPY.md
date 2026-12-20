# SpendLens Landing Copy

## Hero Headline (7 words)

**Stop overpaying for LLM API tokens**

## Hero Subheadline (24 words)

Describe your workload or enter your numbers to get a deterministic breakdown of cheaper models, routing, prompt caching, and batch savings across 6 providers.

## Primary CTA Copy

- Primary button (form submit): **Calculate my savings**
- Secondary action (AI intake): **Auto-fill form**
- High-savings banner CTA (`>= $1,000/mo`): **Book a Meterline call**
- Low-savings banner CTA (`< $50/mo`): **Price-drop alerts**

## Social Proof Block _(MOCKED — for preview/layout only)_

> _Note: Testimonials and aggregate stats below are mocked placeholders for the assignment build._
>
> **Trusted by engineering teams auditing $2.4M+ in annual LLM spend**
>
> - _"Cut our support-bot bill by 68% in an afternoon just by fixing caching and moving ticket tagging off our flagship model."_ — **R. Sharma, CTO (Seed-stage SaaS)** _(mocked)_
> - _"Finally a cost calculator that doesn't invent fake savings or hide behind a login wall."_ — **M. Chen, Founding Engineer** _(mocked)_

## FAQ (5 Questions)

**1. Is my data stored?**
No data is saved until you explicitly enter your email to save or share a report. Form edits live only in your browser's `localStorage`. When you save a report, your email and optional company name are stored privately in Postgres and **stripped from the public `/r/[id]` share link**.

**2. How accurate is this?**
Every token price, cache rate, and batch discount is sourced directly from official provider documentation (listed in `PRICING_SOURCES.md`) and verified on 2026-12-17. Calculations are 100% deterministic TypeScript—no AI is used in the math. That said, real-world savings vary with prompt variance, cache hit rates, and model output quality, so always test recommended downgrades on a sample of your real prompts first.

**3. Do I need to create an account or connect my API key?**
No. There is no login, and SpendLens never asks for your OpenAI, Anthropic, or Gemini API keys.

**4. Why doesn't SpendLens double-count prompt caching and model downgrades?**
Levers are applied strictly in sequence (**Downgrade → Routing → Caching → Batch → Meterline 20% committed capacity**) on the _remaining_ cost after the previous step. That way, caching savings are only calculated on the model you would actually run—never on a pricey model we just told you to replace.

**5. What happens if the plain-English AI intake fails or hits its limit?**
SpendLens falls back cleanly to the manual form with a clear status message. You can still build multi-line workloads, run the full cost engine, and save/share reports with AI turned completely off.
