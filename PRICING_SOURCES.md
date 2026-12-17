# Pricing Sources

All prices are in USD per 1M tokens, verified from official provider documentation on 2026-12-17.

## OpenAI

Short context rates (up to 272,000 input tokens, Standard tier). Regional processing and FedRAMP add +10%.

- `gpt-6.3-astra` (flagship): input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- `gpt-6.2-sol` (mid-tier): input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- `gpt-6.1-terra` (mid-tier): input $1.00 / output $5.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- `gpt-6-luna` (smallest): input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Prompt caching (`gpt-6.3-astra`): write $10.00 (30m) / $20.00 (12h) / read $0.40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Prompt caching (`gpt-6.2-sol`): write $2.50 (30m) / $5.00 (12h) / read $0.10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Prompt caching (`gpt-6.1-terra`): write $1.25 (30m) / $2.50 (12h) / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Prompt caching (`gpt-6-luna`): write $0.125 (30m) / $0.25 (12h) / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Background requests: 30% below Standard (2-hour window) / 40% below Standard (8-hour window) — https://developers.openai.com/api/docs/pricing — checked 2026-12-17

## Anthropic

- `Claude Fable 5.2` (flagship): input $8.00 / output $40.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- `Claude Opus 5.5` (flagship): input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- `Claude Sonnet 5.5` (mid-tier): input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- `Claude Haiku 5.5` (smallest, ≤100K input tokens): input $0.10 / output $0.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- `Claude Haiku 5.5` (smallest, >100K input tokens): input $0.50 / output $2.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Prompt caching (`Claude Fable 5.2`): write $10.00 (5m) / $16.00 (1h) / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Prompt caching (`Claude Opus 5.5`): write $5.00 (5m) / $8.00 (1h) / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Prompt caching (`Claude Sonnet 5.5`): write $2.50 (5m) / $4.00 (1h) / read $0.10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Prompt caching (`Claude Haiku 5.5`, ≤100K): write $0.125 (5m) / $0.20 (1h) / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Batch API: 50% discount on both input and output tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17

## Google (Gemini)

Standard Paid tier rates in USD per 1M tokens. Output includes thinking tokens. Implicit caching only (no explicit cache write fee listed).

- `Gemini 4 Carbon` (`gemini-4-carbon`, flagship): input $4.00 / output $20.00 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- `Gemini 4 Neon` (`gemini-4-neon`, mid-tier): input $3.00 / output $15.00 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- `Gemini 4 Hydrogen` (`gemini-4-hydrogen`, smallest/fast): input $1.50 / output $7.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- Context caching (`gemini-4-carbon`): read $0.20 per 1M tokens (implicit caching only) — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- Context caching (`gemini-4-neon`): read $0.15 per 1M tokens (implicit caching only) — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- Context caching (`gemini-4-hydrogen`): read $0.075 per 1M tokens (implicit caching only) — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- Batch API: 50% cost reduction (Paid tier) — https://aistudio.google.com/docs/pricing — checked 2026-12-17

## Mistral

Standard tier, USD, per 1M tokens (Regional inference adds +10%).

- `Mistral Large 4` (flagship): input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Prompt caching (`Mistral Large 4`): cached input $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- `Mistral Small 4` (mid-tier): input $0.15 / output $0.60 per 1M tokens (no prompt caching listed) — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- `Ministral 3 (3B)` (smallest): input $0.10 / output $0.10 per 1M tokens (no prompt caching listed) — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Additional official models noted: `Magistral Medium` ($2.00 / $5.00), `Magistral Small` ($0.50 / $1.50), `Ministral 3 (14B)` ($0.20 / $0.20), `Ministral 3 (8B)` ($0.15 / $0.15) — https://docs.mistral.ai/inference/pricing — checked 2026-12-17

## DeepSeek

Note: DeepSeek's official API docs currently list two public models (`deepseek-v4-pro` and `deepseek-flash`), both with Peak and Off-Peak rates. We use Peak rates in the cost engine as the conservative baseline.

- `deepseek-v4-pro` (`DeepSeek-V4-Pro-0813`, flagship): Peak input $1.32 / output $3.96 per 1M tokens (Off-Peak: $0.66 / $1.98) — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17
- Prompt caching (`deepseek-v4-pro`): Peak cache hit $0.044 per 1M tokens (Off-Peak: $0.022) — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17
- `deepseek-flash` (`DeepSeek-V4.1-Flash-1214`, smallest/fast): Peak input $0.30 / output $1.20 per 1M tokens (Off-Peak: $0.15 / $0.60) — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17
- Prompt caching (`deepseek-flash`): Peak cache hit $0.006 per 1M tokens (Off-Peak: $0.003) — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17

## Groq (Hosted Open-Weight)

Note: `Llama 3.1 8B` and `Llama 3.3 70B` currently list "Contact Sales" (Enterprise) on Groq's docs, so we use Groq's publicly priced open-weight models instead.

- `Qwen/Qwen3.8-27B` (`qwen/qwen3.8-27b`, Preview, flagship open-weight): input $0.80 / output $4.00 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
- `GPT OSS 120B` (`openai/gpt-oss-120b`, Production, mid-tier open-weight): input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
- `GPT OSS 20B` (`openai/gpt-oss-20b`, Production, smallest open-weight): input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
- Prompt caching / Batch API: not listed on Groq's models pricing table — https://console.groq.com/docs/models — checked 2026-12-17
