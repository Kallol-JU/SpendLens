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

## Day 4 — 2026-12-18

**Hours worked:** 2
**Shipped today:** Added Zod schema validation for plain-English LLM intake (`src/lib/llm/schema.ts`), 3 intake validation unit tests (10 total passing tests), per-IP rate limiting + $4.50/day safety cap (`src/lib/llm/guards.ts`), and the `/api/intake` route with clean fallback to manual mode.
**Learned:** Separating schema validation from the LLM route handler keeps intake tests fast, deterministic, and offline-runnable in CI.
**Stuck on:** Nothing blocking — frontend form, Results page, and database persistence left for Days 5–6.
**Tomorrow:** Build the multi-line workload form with localStorage persistence, the Results page with lever breakdown chart, lead capture (DB + Resend), and dynamic OG shareable URLs.

## Day 4 — 2026-12-18

**Hours worked:** 3
**Shipped today:** Built Zod schema validation for plain-English LLM intake, 3 validation unit tests (10 total passing), per-IP rate limiting + $4.50/day spend cap (`src/lib/llm/guards.ts`), `/api/intake` with graceful fallback, and the full interactive UI (`WorkloadForm` with localStorage persistence + inferred-field badges, `ResultsView` with lever bar chart + conditional Meterline/efficient CTAs, and `page.tsx`).
**Learned:** Next.js 16 + React 19 flags synchronous `setState` inside `useEffect`; wrapping `localStorage` hydration in `queueMicrotask` keeps both ESLint and SSR hydration happy.
**Stuck on:** Nothing blocking — wiring up database persistence, transactional email, and shareable OG report URLs tomorrow.
**Tomorrow:** Connect Postgres (Supabase/Neon) + Resend email, add lead capture & `/r/[id]` public shareable URL with dynamic `opengraph-image.tsx`, and run customer interviews.

## Day 5 — 2026-12-19

**Hours worked:** 5
**Shipped today:** Set up Supabase Postgres (`reports` table) and Resend email integration, built `src/lib/db/reports.ts`, `POST /api/reports`, `SaveReportForm`, the public PII-stripped `/r/[id]` page, and dynamic `opengraph-image.tsx`. Fixed Next.js 16 Cache Components prerendering on `/r/[id]` (`export const instant = false`).
**Learned:** Next.js 16.5 enables Cache Components by default, so dynamic DB-backed routes need explicit opt-out for blocking crawler-friendly SSR.
**Stuck on:** Had a brief Vercel build failure because an older commit redeployed before pushing the `instant = false` fix.
**Tomorrow:** Write all remaining engineering and entrepreneurial Markdown docs, finalize `CUSTOMER_CONVERSATIONS.md`, run Lighthouse mobile checks, capture screenshots/demo video, and submit.

## Day 6 — 2026-12-20

**Hours worked:** 4
**Shipped today:** Completed `PROMPTS.md`, `TESTS.md`, `ARCHITECTURE.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `LANDING_COPY.md`, `METRICS.md`, `RETRO.md`, `README.md`, and `CUSTOMER_CONVERSATIONS.md`. Verified green CI on `main` and final live Vercel deployment.
**Learned:** Documenting unit economics and real user conversations surfaces blind spots (like unused subscription quota vs. pay-per-token API spend) that pure coding never reveals.
**Stuck on:** Nothing blocking — ready to run final Lighthouse audit, record demo video, and submit.
**Tomorrow:** Submit Google Form before deadline (Round 1 complete).
