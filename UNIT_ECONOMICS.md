# Unit Economics: SpendLens → Meterline

## Value of a Converted Customer (LTV Assumptions)

Assumptions for a typical Series A–B target customer converting from SpendLens:

- **Gross monthly LLM spend:** $15,000/mo ($180,000/yr) at list price
- **Meterline discount to customer:** 20% off list → **$12,000/mo ($144,000/yr) contract**
- **Meterline gross margin:** **15%** on committed-use resale + routing gateway (i.e., $1,800/mo gross profit; **$21,600/yr gross profit per customer**)
- **Average retention:** 24 months (committed API capacity is sticky once routed in production)
- **Estimated Customer LTV (Gross Profit):** `24 × $1,800` = **$43,200**
  _(Note: We model LTV on **gross profit**, not top-line resale revenue, so acquisition math stays honest.)_

## Customer Acquisition Cost (CAC) by Channel

- **SpendLens Organic (Show HN, X, Slack shares):** Infra costs (~$25/mo Vercel/Supabase/Resend) + ~$10/mo LLM intake cap ≈ **$35/mo**, plus ~10 hrs/mo founder/marketing time (~$1,000/mo opportunity cost). At 200 reports/mo and 2% end-to-end conversion (4 customers/mo): **fully loaded CAC ≈ $260/customer** (direct cash CAC **~$9**).
- **Newsletter Sponsorship (future paid scale):** ~$1,500 per placement → ~150 visits → ~15 saved reports → 0.5–1 customer → **CAC ≈ $1,500–$3,000**.
- **Meterline Outbound / Cold Sales (benchmark):** ~$6,000–$10,000 fully loaded CAC per closed logo.

Even with paid newsletter scaling, SpendLens keeps LTV:CAC above **14:1** ($43,200 / $3,000) and **~166:1** organically.

## Required Conversion Rates to Be Profitable

At our **baseline organic cost** (~$1,035/mo all-in including time):

- **Report → Email saved:** 25%
- **Saved report → Call booked (among `>= $1,000/mo` savings leads):** 15%
- **Call booked → Paying customer:** 25%
- **End-to-end (`report → customer`):** `0.25 × 0.15 × 0.25` = **0.94%** (roughly 1 paying customer per ~106 completed reports)

**Break-even:** Just **1 new customer every 20 months** covers cash infra costs, and **1 new customer every 40 months** covers fully loaded LTV payback. Every month producing 1+ closed customer yields **$43,200** in gross-profit LTV on ~$1,035 of spend.

## Math to $1M ARR in 18 Months

Here we measure **net ARR (gross-margin revenue)** vs. **top-line committed revenue**:

- **If $1M top-line ARR:** At $144,000 ACV per customer, Meterline needs **7 closed customers** over 18 months (~1 every 2.5 months).
  - At 0.94% end-to-end conversion, that requires **~750 completed SpendLens reports** (~42/month).
- **If $1M gross-profit ARR** (the harder, truer bar): At $21,600 gross profit/customer/yr, Meterline needs **47 closed customers** over 18 months (~2.6 customers/month).
  - At 0.94% end-to-end conversion, that requires **~5,000 completed reports** (~278/month) — **~1,100–1,400 monthly visitors** at a 20–25% visitor-to-report rate.

## What Has to Be True

1. High-savings leads (`>= $1,000/mo`) must actually trust our pricing/tier math enough to book a call (15%+ click-to-book).
2. Meterline's routing gateway must deliver the promised 20% committed savings without degrading latency or eval scores.
3. Public `/r/[id]` sharing must bring at least 20–30% referral traffic so organic volume sustains ~300+ reports/month without relying on paid ads.
