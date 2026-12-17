## Day 1 — 2026-12-15

**Hours worked:** 2.3
**Shipped today:** Chose product name and Next.js + TypeScript + Tailwind stack. Initialized repo structure, Vitest, GitHub Actions CI, and deployed initial app to Vercel.
**Learned:** Next.js App Router handles dynamic OG images and SSR meta tags natively, which avoids crawler issues common in client-only React SPAs.
**Stuck on:** Nothing yet — gathering official pricing and benchmark URLs next.
**Tomorrow:** Document all 6 providers in PRICING_SOURCES.md and MODEL_TIERS.md, build the deterministic cost engine, and write unit tests.

## Day 2 — 2026-12-16

**Hours worked:** 0
**Shipped today:** Took the day off for a university exam.
**Learned:** Need to protect daily momentum by keeping the remaining 4 days strictly scoped to MVP features first.
**Stuck on:** Behind by one day on pricing research and the cost engine; catching up on Day 3.
**Tomorrow:** Lock official pricing and benchmark sources for all 6 providers, build the deterministic cost engine, and write unit tests.

## Day 3 — 2026-12-17

**Hours worked:** 3
**Shipped today:** Verified official pricing for all 6 providers in PRICING_SOURCES.md (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Groq), documented task-type quality tiers in MODEL_TIERS.md, built src/lib/engine/types.ts, models.ts (19 models), and calculator.ts (sequential 5-lever waterfall), and added 6 Vitest unit tests including a non-double-counting check.
**Learned:** Applying levers sequentially on the remaining cost prevents double-counting caching or batch discounts on models you already recommended replacing. Also noted DeepSeek lists Peak/Off-Peak rates and Groq's Llama models are Enterprise-only ("Contact Sales"), so we used publicly priced open-weight models instead.
**Stuck on:** Nothing blocking — moving to UI and plain-English AI intake next.
**Tomorrow:** Build the multi-line workload form with localStorage persistence and the server-side /api/intake LLM endpoint with schema validation, fallback, rate limiting, and a $5/day spend cap.
