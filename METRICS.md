# Product Metrics: SpendLens

Because teams only audit their LLM API bill a few times a year (usually after a pricing spike or quarterly margin review), **Daily Active Users (DAU) is the wrong metric.** A healthy user runs SpendLens once, shares the report internally, and leaves.

## North Star Metric

**Qualified High-Savings Leads Captured per Month** — defined as unique email-saved reports showing **`>= $1,000/month` in potential savings**.

**Why:** SpendLens exists to do two things: help engineers honestly audit their stack, and generate high-intent pipeline for Meterline. Raw traffic or total calculations can be inflated by students or tiny `$5/month` side projects; `$1,000+/mo` savings leads represent teams whose pain is large enough to justify Meterline's routing gateway and committed-capacity contracts.

## 3 Input Metrics That Drive It

1. **Report Completion Rate** (`completed calculations / unique landing visitors`): Measures whether cold visitors from HN/X understand the value and aren't blocked by filling in token counts (validates the plain-English AI intake).
2. **Email Capture Rate** (`saved reports / completed calculations`): Measures trust in the results page—do engineers believe the numbers enough to hand over a work email and share the link?
3. **Share-Link Viral Factor** (`new visitors arriving via /r/[id] / saved reports`): Measures whether the dynamic OG card and PII-stripped link actually turn one engineer's audit into a Slack/X growth loop.

## What I'd Instrument First

Minimal privacy-friendly funnel events (e.g., PostHog or Plausible) with zero prompt PII logged:

- `intake_submitted` (and `intake_succeeded` vs. `intake_fallback_triggered`)
- `report_calculated` (with bucketed `savings_tier`: `<50`, `50_to_1k`, `over_1k`)
- `report_saved` (tracks email capture + `wants_price_alerts`)
- `meterline_cta_clicked` and `share_link_copied`
- `public_report_viewed` (for `/r/[id]` attribution)

## What Number Would Make Me Change Direction

- **Report Completion Rate < 20%** after the first 200 visitors → The form is still too intimidating. Pivot toward one-click workload presets or CSV usage import (bonus feature) instead of asking for token counts.
- **Email Capture Rate < 8%** (or **0 booked calls** from the first 20 high-savings reports) → Users either don't trust our quality-tier assumptions or don't value Meterline's 20% offer enough to talk to sales. Pivot toward proof (live side-by-side prompt spot-checks).
