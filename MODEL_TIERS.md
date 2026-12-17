# Model Quality Tiers

Each model is scored **1–3** per task type to drive deterministic recommendations in `src/lib/engine/calculator.ts`:

- **3 (`must_stay_frontier`)**: Top-tier reasoning, coding, or long-horizon agentic work.
- **2 (`good_enough`)**: Balanced quality for everyday production workloads.
- **1 (`cheapest_that_works`)**: High-volume, latency-sensitive, or structured low-complexity tasks.

> **Important:** A task only qualifies for models with `score >= requiredScore`. When scores tie, the engine picks the lowest-cost model.

---

## Provider Tier Placements & Sources

### OpenAI

Source: [OpenAI API Pricing & Model Catalog](https://developers.openai.com/api/docs/pricing) (checked 2026-12-17)

- **`gpt-6.3-astra`** (`flagship`): Score **3** on all 6 tasks. Flagship tier ($8/$40 per 1M tokens) positioned for demanding reasoning, coding, and multi-step workflows.
- **`gpt-6.2-sol`** (`mid`): Score **2** on `agentic_multistep` and `code_generation`; Score **3** on `chat`, `classification_extraction`, `summarisation`, `rag_qa`. Default production tier ($2/$10).
- **`gpt-6.1-terra`** (`mid`): Score **2** on `chat`, `summarisation`, `rag_qa`, `code_generation`, `agentic_multistep`; Score **3** on `classification_extraction`. Lower-cost mid-tier ($1/$5).
- **`gpt-6-luna`** (`small`): Score **2** on `classification_extraction`; Score **1** on all other tasks. Smallest, lowest-cost tier ($0.10/$0.50).

### Anthropic

Sources: [Claude Platform Pricing](https://platform.claude.com/docs/en/about-claude/pricing) and [Models Overview](https://docs.anthropic.com/en/docs/about-claude/models/overview) (checked 2026-12-17)

- **`Claude Fable 5.2`** (`flagship`): Score **3** on all 6 tasks. Official docs describe it for "demanding reasoning and long-horizon agentic work" ($8/$40).
- **`Claude Opus 5.5`** (`flagship`): Score **3** on all 6 tasks. Official docs describe it for "long-running agentic coding and knowledge work" ($4/$20).
- **`Claude Sonnet 5.5`** (`mid`): Score **2** on `agentic_multistep`; Score **3** on `chat`, `classification_extraction`, `summarisation`, `rag_qa`, `code_generation`. Official docs describe it as "the best combination of speed and intelligence" ($2/$10).
- **`Claude Haiku 5.5`** (`small`): Score **2** on `classification_extraction`; Score **1** on all other tasks. Official docs explicitly target "high-volume, latency-sensitive tasks such as classification, extraction, and routing" ($0.10/$0.50 up to 100K input tokens).

### Google (Gemini)

Source: [Gemini Developer API Pricing](https://aistudio.google.com/docs/pricing) (checked 2026-12-17)

- **`gemini-4-carbon`** (`flagship`): Score **3** on all 6 tasks. Official docs call it "our most capable reasoning model, built for complex software engineering, deep mathematical and scientific problem solving, high factual accuracy, autonomous multi-step agents" ($4/$20).
- **`gemini-4-neon`** (`mid`): Score **3** on `chat`, `classification_extraction`, `summarisation`, `rag_qa`, `code_generation`; Score **2** on `agentic_multistep`. Official docs describe it as "frontier-level intelligence with fast end-to-end task completion" ($3/$15).
- **`gemini-4-hydrogen`** (`small`): Score **2** on `chat`, `classification_extraction`, `summarisation`, `rag_qa`, `code_generation`; Score **1** on `agentic_multistep`. Official docs position it for "everyday coding and agentic workflows" ($1.50/$7.50).

### Mistral

Source: [Mistral Inference Pricing](https://docs.mistral.ai/inference/pricing) (checked 2026-12-17)

- **`Mistral Large 4`** (`flagship`): Score **3** on `chat`, `classification_extraction`, `summarisation`, `rag_qa`; Score **2** on `code_generation`, `agentic_multistep`. Flagship generalist model ($0.70/$2.10).
- **`Mistral Small 4`** (`mid`): Score **2** on `chat`, `classification_extraction`, `summarisation`, `rag_qa`; Score **1** on `code_generation`, `agentic_multistep` ($0.15/$0.60).
- **`Ministral 3 (3B)`** (`small`): Score **2** on `classification_extraction`; Score **1** on all other tasks ($0.10/$0.10).

### DeepSeek

Source: [DeepSeek Models & Pricing](https://api-docs.deepseek.com/quick_start/pricing/) (checked 2026-12-17)

- **`deepseek-v4-pro`** (`flagship`): Score **3** on `classification_extraction`, `summarisation`, `rag_qa`, `code_generation`; Score **2** on `chat`, `agentic_multistep`. Official docs list both thinking/non-thinking modes, JSON output, and tool calls ($1.32/$3.96 peak).
- **`deepseek-flash`** (`small`): Score **2** on `classification_extraction`, `summarisation`, `rag_qa`; Score **1** on `chat`, `code_generation`, `agentic_multistep` ($0.30/$1.20 peak).

### Groq (Hosted Open-Weight)

Source: [Groq Supported Models](https://console.groq.com/docs/models) (checked 2026-12-17)

- **`qwen/qwen3.8-27b`** (`flagship` open-weight, Preview): Score **2** on `chat`, `classification_extraction`, `summarisation`, `rag_qa`, `code_generation`; Score **1** on `agentic_multistep` ($0.80/$4.00, ~450 tok/s).
- **`openai/gpt-oss-120b`** (`mid` open-weight, Production): Score **2** on `chat`, `classification_extraction`, `summarisation`, `rag_qa`, `code_generation`; Score **1** on `agentic_multistep`. Official docs highlight browser search, code execution, and reasoning ($0.33/$0.71, ~500 tok/s).
- **`openai/gpt-oss-20b`** (`small` open-weight, Production): Score **2** on `classification_extraction`; Score **1** on all other tasks ($0.17/$0.36, ~1,000 tok/s).

---

## Tier Matrix by Task Type

| Model                 | Chat | Classification / Extraction | Summarisation | Code Gen | RAG / Q&A | Agentic / Multi-step |
| :-------------------- | :--: | :-------------------------: | :-----------: | :------: | :-------: | :------------------: |
| `gpt-6.3-astra`       |  3   |              3              |       3       |    3     |     3     |          3           |
| `gpt-6.2-sol`         |  3   |              3              |       3       |    2     |     3     |          2           |
| `gpt-6.1-terra`       |  2   |              3              |       2       |    2     |     2     |          2           |
| `gpt-6-luna`          |  1   |              2              |       1       |    1     |     1     |          1           |
| `Claude Fable 5.2`    |  3   |              3              |       3       |    3     |     3     |          3           |
| `Claude Opus 5.5`     |  3   |              3              |       3       |    3     |     3     |          3           |
| `Claude Sonnet 5.5`   |  3   |              3              |       3       |    3     |     3     |          2           |
| `Claude Haiku 5.5`    |  1   |              2              |       1       |    1     |     1     |          1           |
| `gemini-4-carbon`     |  3   |              3              |       3       |    3     |     3     |          3           |
| `gemini-4-neon`       |  3   |              3              |       3       |    3     |     3     |          2           |
| `gemini-4-hydrogen`   |  2   |              2              |       2       |    2     |     2     |          1           |
| `Mistral Large 4`     |  3   |              3              |       3       |    2     |     3     |          2           |
| `Mistral Small 4`     |  2   |              2              |       2       |    1     |     2     |          1           |
| `Ministral 3 (3B)`    |  1   |              2              |       1       |    1     |     1     |          1           |
| `deepseek-v4-pro`     |  2   |              3              |       3       |    3     |     3     |          2           |
| `deepseek-flash`      |  1   |              2              |       2       |    1     |     2     |          1           |
| `qwen/qwen3.8-27b`    |  2   |              2              |       2       |    2     |     2     |          1           |
| `openai/gpt-oss-120b` |  2   |              2              |       2       |    2     |     2     |          1           |
| `openai/gpt-oss-20b`  |  1   |              2              |       1       |    1     |     1     |          1           |

---

## Where We Used Judgment

1. **Classification / extraction is bumped +1 on small models:** Structured tagging and classification rarely need frontier reasoning, so `Claude Haiku 5.5`, `gpt-6-luna`, `Ministral 3 (3B)`, `deepseek-flash`, and `openai/gpt-oss-20b` score **2 (`good_enough`)** here even though they score **1** for open-ended coding or multi-step agents.
2. **Conservative scores on `agentic_multistep`:** Multi-step tool calls compound error rates quickly (one bad call breaks the chain). We restricted Score **3** on `agentic_multistep` strictly to verified flagship reasoning models (`gpt-6.3-astra`, `Claude Fable 5.2`, `Claude Opus 5.5`, `gemini-4-carbon`).
3. **DeepSeek Peak vs. Off-Peak:** We modeled DeepSeek using **Peak** rates rather than Off-Peak so SpendLens never overpromises savings to teams running 24/7 traffic.
4. **Groq Preview models:** `qwen/qwen3.8-27b` is marked Preview on Groq's docs. It is included for transparency, but production recommendations should note Groq's deprecation policy for Preview models.
5. **Documentation vs. third-party benchmarks:** Because newer Dec 2026 models (`gpt-6.3-astra`, `Claude Fable 5.2`, `gemini-4-carbon`) have limited standardized third-party leaderboard coverage at launch, placements combine official provider capability descriptions with relative pricing tiers. Users should always evaluate on a small sample of real prompts before migrating.
