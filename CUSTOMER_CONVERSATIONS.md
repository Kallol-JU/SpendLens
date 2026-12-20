# Customer Conversations

Notes from three real 10–15 minute conversations with college seniors currently paying for LLM plans (note: all three use flat monthly subscriptions rather than raw pay-per-token API keys, which became an important product insight documented below).

---

## 1. Monami Chakraborty (`linkedin.com/in/monami-chakraborty-pm/`)

- **Role & Stage:** Software Engineer at TCS (enterprise IT services)
- **Plan & Approx. Monthly Spend:** Claude Team plan (standard seat), **~₹2,399/month** (~$28/mo USD)
- **Key Points / Quotes from the Conversation:**
  - Said _"Claude is far better than any other coding tool"_ for her daily engineering work.
  - Highlighted that it _"works directly with her day-to-day coding tools"_, which makes switching away feel costly even if another model is cheaper on paper.
  - Admitted she _"doesn't have much time, so many of her tokens get wasted"_ before the monthly quota resets.
- **Most Surprising Thing She Said:** Even when someone is genuinely happy with a tool's quality, they can still quietly waste a large share of their paid quota simply because their schedule fluctuates month to month.
- **What It Changed in SpendLens:** Reinforced our decision to include **task-specific quality tiers** (`must_stay_frontier` vs `good_enough`) instead of blindly recommending the cheapest model, because developers won't switch away from tools that already fit their daily coding workflow.

---

## 2. Debrup Saha (`linkedin.com/in/debrup-saha/`)

- **Role & Stage:** Software Engineer at TCS (enterprise IT services)
- **Plan & Approx. Monthly Spend:** Claude Pro plan, **~₹2,399/month** (~$28/mo USD)
- **Key Points / Quotes from the Conversation:**
  - Uses Claude regularly for his day-to-day development work.
  - Said the tool _"is the best"_ in terms of output quality for coding tasks.
  - Mentioned that _"the money he needs to pay is a bit much"_ relative to how much he actually gets to use it each month.
- **Most Surprising Thing He Said:** The friction isn't unhappiness with the model—it's paying a fixed monthly bill (~₹2,399) while feeling the value-per-rupee doesn't always match real usage.
- **What It Changed in SpendLens:** Motivated the **honest low-savings state (`< $50/mo`)** in `ResultsView.tsx` and the **price-drop alert opt-in** rather than inventing fake savings numbers. It also sharpened our `GTM.md` focus: target teams with variable, high-volume API spend ($5k–$50k/mo) where pay-per-token routing and caching actually move the needle.

---

## 3. Arjo Ghosh (`linkedin.com/in/arjo-ghosh-23bb72254/`)

- **Role & Stage:** M.Tech Student at IIT Bhubaneswar (academic research)
- **Plan & Approx. Monthly Spend:** Google Gemini Pro plan, **~₹1,950/month** (~$23/mo USD)
- **Key Points / Quotes from the Conversation:**
  - Primarily uses AI for academic research, literature reading, and drafting.
  - Said _"Gemini does research the best"_ for his workflow.
  - Praised its _"awesome connectivity across all Google apps"_ and noted he _"has no issue with pricing because it's already cheaper than Claude."_
- **Most Surprising Thing He Said:** Ecosystem integration (Google Docs, Drive, Gmail) mattered just as much as raw token price—he wasn't actively shopping for a cheaper alternative at all.
- **What It Changed in SpendLens:** Showed that a real-world buyer's willingness to switch depends on **workflow lock-in**, not just per-token cost. That influenced the **"Trade-off"** column inside `ResultsView.tsx`'s top-3 model comparison table and confirmed why `METRICS.md` must filter for high-savings API teams (`>= $1,000/mo`) rather than counting every individual subscriber.
