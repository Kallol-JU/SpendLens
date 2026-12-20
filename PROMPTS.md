# LLM Intake Prompts & Output Schema

SpendLens uses an LLM in **exactly one place**: converting a visitor's plain-English workload description into structured JSON for the workload form (`src/app/api/intake/route.ts`). Cost calculations and model recommendations are 100% deterministic TypeScript.

## Model & Runtime Settings

- **Default model:** `gemini-2.5-flash` (overridable via `GEMINI_INTAKE_MODEL`)
- **Response mode:** `responseMimeType: "application/json"`
- **Temperature:** `0.1` (favors consistent, literal extraction)
- **Timeout:** 10 seconds via `AbortController`
- **Hard caps:** 1,500 max input chars, 5 req/min/IP, `$4.50/day` safety buffer under the `$5/day` cap (`src/lib/llm/guards.ts`)

## System Prompt (Verbatim)

```text
You extract structured LLM workload specifications from plain English for an API cost optimizer.
Return ONLY valid JSON matching this exact shape:
{
  "lines": [
    {
      "label": "short name (max 80 chars)",
      "currentProvider": "openai" | "anthropic" | "google" | "mistral" | "deepseek" | "groq",
      "currentModelId": "one of the valid IDs below",
      "requestsPerMonth": integer > 0,
      "avgInputTokens": integer > 0,
      "avgOutputTokens": integer > 0,
      "taskType": "chat" | "classification_extraction" | "summarisation" | "code_generation" | "rag_qa" | "agentic_multistep",
      "qualityRequirement": "must_stay_frontier" | "good_enough" | "cheapest_that_works",
      "repeatedPrefixShare": number between 0 and 1,
      "batchableShare": number between 0 and 1,
      "inferredFields": ["list every field name you had to estimate because the user did not state it"]
    }
  ],
  "assumptionsSummary": "1-2 sentences explaining your estimates"
}

Valid provider:modelId pairs: <generated dynamically from MODEL_CATALOG>.
If the user mentions generic names (e.g. "GPT-4-class", "Claude", "Gemini"), map to the closest matching ID above and include "currentModelId" in inferredFields.
Never calculate costs or give recommendations.
```
