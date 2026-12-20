# Go-To-Market Plan: SpendLens

## Exact Target User

**VP of Engineering, CTO, or Founding Engineer at a Series A–B B2B SaaS company (15–120 employees)** spending **$5,000–$50,000/month** on LLM APIs across 2–5 production features (support bots, internal copilots, document extraction, nightly batch jobs). They have paying customers, a CFO or board starting to ask about gross margins, and no dedicated FinOps engineer.

## The Trigger Moment

Their monthly OpenAI or Anthropic invoice spikes—usually after a feature rollout, a new customer onboarding, or a quarterly board-deck margin review where AI COGS jumped above 15–20% of revenue. That afternoon they search:

- `"reduce OpenAI API cost without losing quality"`
- `"Claude Opus vs Sonnet cost calculator"`
- `"LLM prompt caching savings estimator"`
- `"cheaper alternative to GPT-6.3 Astra for classification"`

## Where They Spend Time Online

- **Communities:** Hacker News (`Show HN` + comment threads on inference pricing), `r/SaaS`, `r/ExperiencedDevs`, `r/LangChain`, and YC Bookface / founder Slack groups.
- **Newsletters:** _Latent Space_, _TLDR AI_, _Ben's Bites_, _The Pragmatic Engineer_, and _Pointer.io_.
- **Discord & X:** LangChain, Vercel, and OpenRouter Discords; X lists around AI infrastructure, FinOps, and indie SaaS founders sharing real API bills.

## First 100 Users in 30 Days ($0 Paid Budget)

1. **Days 1–5 — Show HN + X Teardown Thread (Target: 40 users):** Publish a "Show HN: SpendLens – Free deterministic LLM API cost audit (no login)" plus an X thread running a realistic 3-workload SaaS stack through SpendLens, showing the exact OG savings card and linking to the public `/r/[id]` report.
2. **Days 6–15 — Direct Bill-Audit Outreach (Target: 30 users):** Reply helpfully in HN, Reddit, and X threads where engineers complain about rising token bills with a link to a pre-modeled public report matching their workload—not a sales pitch.
3. **Days 16–25 — Newsletter & Community Seeding (Target: 20 users):** Pitch a 2-sentence blurb to _TLDR AI_, _Ben's Bites_, and _Latent Space_ editors offering a free, no-login utility readers can benchmark in 60 seconds.
4. **Days 26–30 — Organic Share Loop (Target: 10 users):** Every saved report generates a PII-stripped `/r/[id]` URL with a dynamic OG savings image designed to drop into internal `#eng-infra` Slack channels when engineers justify a model migration to their CFO.

## One Channel Only Meterline Could Use

**Meterline's existing sales pipeline and customer-onboarding gateway traffic.** Every prospect who books a demo with Meterline (and every existing customer expanding to a new feature) can get a pre-filled SpendLens report generated from anonymized aggregate token shapes during discovery—giving sales reps a concrete savings number before the first contract call, which no standalone calculator startup can replicate.

## What Good Week-1 Numbers Look Like

- **150+ unique visitors** from Show HN, X, and direct shares
- **60+ completed calculations** (~40% visitor -> calculation)
- **15+ saved reports / emails** (~25% calculation -> email capture)
- **3–5 qualified high-savings leads** (`>= $1,000/mo` potential savings) clicking through to book a Meterline call
