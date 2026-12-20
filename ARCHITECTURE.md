# SpendLens Architecture

## System Overview

```mermaid
flowchart LR
  User["Visitor (No Login)"] --> Form["WorkloadForm (localStorage)"]
  Form -->|Optional plain English| Intake["POST /api/intake"]
  Intake --> Guards["Rate Limit + $4.50/day Cap"]
  Guards --> Gemini["Gemini 2.5 Flash (JSON Mode)"]
  Gemini --> Zod["Zod IntakeResponseSchema"]
  Zod -->|Valid| Form
  Zod -->|Error / Timeout / Disabled| Fallback["Graceful Manual Fallback"]
  Fallback --> Form
  Form -->|Review & Calculate| Engine["Deterministic Cost Engine (TS)"]
  Engine --> Results["ResultsView + Lever Chart"]
  Results -->|Email Lead Capture| Save["POST /api/reports"]
  Save --> DB["Supabase Postgres"]
  Save --> Email["Resend Email API"]
  Save --> Public["/r/[id] Public Report (PII stripped)"]
  Public --> OG["/r/[id]/opengraph-image.tsx"]
```

## Data Flow (Plain-English Input to Final Report)

1. A visitor arrives cold (no login required) and either describes their workload in plain English or enters values directly in the manual form.
2. Plain-English text hits `POST /api/intake`, which enforces per-IP rate limiting (5 req/min), max length (1,500 chars), API key checks, and a hard `$4.50/day` budget cap.
3. Gemini returns JSON, validated strictly against `IntakeResponseSchema` (Zod). Any error, 10-second timeout, invalid format, or missing API key falls back cleanly to the manual form with a clear user message.
4. Extracted workload lines populate `WorkloadForm` with `inferred` badges so the user reviews and edits every estimate before any cost math runs. Form state persists in `localStorage`.
5. Clicking **Calculate my savings** runs `calculateCostReport()` purely in deterministic TypeScript using the verified 19-model catalog (`src/lib/engine/models.ts`) in a strict non-double-counting waterfall: **Downgrade -> Routing -> Caching -> Batch -> 20% Meterline Committed Capacity**.
6. `ResultsView` displays headline spend/savings, sequential lever contribution bars, top 3 qualifying model options per line, and conditional CTAs (Meterline call when savings `>= $1,000/mo`; honest price-drop alert signup when savings `< $50/mo`).
7. Submitting the lead form posts to `POST /api/reports`, validates with Zod, applies per-IP rate limiting, stores the lead and report in Supabase Postgres, sends a report link via Resend, and returns the unique `/r/[id]` URL.
8. `/r/[id]` explicitly selects only non-PII columns (`id`, `created_at`, `report_json`) so email and company name are never exposed publicly, and `/r/[id]/opengraph-image.tsx` renders a dynamic `1200x630` PNG card for social previews.

## Why This Stack

- **Next.js 16 (App Router) + TypeScript:** Native SSR metadata and `opengraph-image.tsx` ensure Twitter/X, Slack, and LinkedIn crawlers see the dynamic savings card without building a separate headless renderer (a major limitation of client-only React SPAs).
- **Tailwind CSS:** Minimal CSS bundle with zero runtime overhead, making mobile Lighthouse targets (`Perf >= 85`, `A11y >= 90`) straightforward to hit.
- **Vitest v3:** Fast, zero-config TypeScript unit testing that runs cleanly in GitHub Actions CI.
- **Supabase Postgres (HTTPS):** Free-tier Postgres accessed over HTTPS with `@supabase/supabase-js`, avoiding serverless connection-pool exhaustion on Vercel.
- **Resend:** Clean free-tier transactional email API for delivering shareable report links.

## Keeping LLM Cost and Latency Bounded

- **Strict LLM isolation:** The LLM is only used for plain-English extraction—pricing math and recommendations are 100% deterministic.
- **Server-only secrets:** `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `RESEND_API_KEY` stay strictly on the server and never enter the client bundle.
- **Abuse & spend guards:** 1,500-char input limit, 5 req/min/IP sliding window, 10-second `AbortController` timeout, `temperature: 0.1`, and a conservative `$4.50/day` budget cap (`src/lib/llm/guards.ts`) below the `$5/day` hard ceiling.

## What I'd Change to Handle 10,000 Reports/Day

1. **Shared rate limiting and spend caps:** Replace the in-memory `Map` and daily spend counter in `src/lib/llm/guards.ts` with **Upstash Redis** so limits stay atomic across concurrent Vercel serverless instances.
2. **Database indexing and HTTP caching:** Add indexes on `reports(created_at)` and `reports(monthly_savings)`, and set cache headers on `/r/[id]` and its OG image since saved reports are immutable.
3. **Async email delivery:** Push Resend email jobs to a lightweight queue (e.g., QStash or Inngest) with retries so `POST /api/reports` responds in under 150ms.
4. **LLM caching and fallback:** Cache normalized plain-English extractions in Redis and add a secondary provider fallback on upstream 5xx errors or timeouts.
5. **Automated pricing sync:** Run a weekly cron job to check official pricing pages, flag diffs, and trigger price-drop alert emails to opted-in users.
