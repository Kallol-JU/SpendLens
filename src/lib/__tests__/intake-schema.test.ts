import { describe, it, expect } from "vitest";
import { IntakeResponseSchema } from "../llm/schema";

describe("LLM intake schema validation", () => {
  it("accepts a valid structured workload response with inferredFields", () => {
    const sample = {
      lines: [
        {
          label: "Support bot",
          currentProvider: "openai",
          currentModelId: "gpt-6.2-sol",
          requestsPerMonth: 40_000,
          avgInputTokens: 2500,
          avgOutputTokens: 400,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0.7,
          batchableShare: 0,
          inferredFields: [
            "avgInputTokens",
            "avgOutputTokens",
            "repeatedPrefixShare",
          ],
        },
      ],
      assumptionsSummary:
        "Estimated average chat token lengths from a long system prompt.",
    };

    const parsed = IntakeResponseSchema.safeParse(sample);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.lines[0].inferredFields).toContain("avgInputTokens");
    }
  });

  it("rejects out-of-range fractions and negative token counts", () => {
    const bad = {
      lines: [
        {
          label: "Tagging job",
          currentProvider: "anthropic",
          currentModelId: "claude-opus-5-5",
          requestsPerMonth: 100_000,
          avgInputTokens: -500,
          avgOutputTokens: 50,
          taskType: "classification_extraction",
          qualityRequirement: "cheapest_that_works",
          repeatedPrefixShare: 1.5, // invalid (> 1)
          batchableShare: 0.8,
        },
      ],
    };

    expect(IntakeResponseSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects unknown providers, invalid task types, or empty lines", () => {
    const unknownProvider = {
      lines: [
        {
          label: "Bot",
          currentProvider: "unknown-corp",
          currentModelId: "foo-1",
          requestsPerMonth: 1000,
          avgInputTokens: 500,
          avgOutputTokens: 200,
          taskType: "invalid_task",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0.2,
          batchableShare: 0,
        },
      ],
    };

    expect(IntakeResponseSchema.safeParse(unknownProvider).success).toBe(false);
    expect(IntakeResponseSchema.safeParse({ lines: [] }).success).toBe(false);
  });
});
