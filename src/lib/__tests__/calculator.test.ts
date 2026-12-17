import { describe, it, expect } from "vitest";
import { calculateCostReport, calculateLineResult } from "../engine/calculator";
import { MODEL_CATALOG } from "../engine/models";
import { ModelSpec, WorkloadLine } from "../engine/types";

const FIXTURE_MODELS: ModelSpec[] = [
  {
    id: "frontier-a",
    provider: "openai",
    displayName: "Frontier A",
    tier: "flagship",
    inputPer1M: 10,
    outputPer1M: 40,
    supportsCaching: true,
    cacheReadPer1M: 1,
    cacheWritePer1M: 12.5,
    supportsBatch: true,
    batchDiscount: 0.5,
    capabilityScoreByTask: {
      chat: 3,
      classification_extraction: 3,
      summarisation: 3,
      code_generation: 3,
      rag_qa: 3,
      agentic_multistep: 3,
    },
  },
  {
    id: "mid-b",
    provider: "anthropic",
    displayName: "Mid B",
    tier: "mid",
    inputPer1M: 2,
    outputPer1M: 10,
    supportsCaching: true,
    cacheReadPer1M: 0.2,
    cacheWritePer1M: 2.5,
    supportsBatch: true,
    batchDiscount: 0.5,
    capabilityScoreByTask: {
      chat: 2,
      classification_extraction: 3,
      summarisation: 2,
      code_generation: 2,
      rag_qa: 2,
      agentic_multistep: 2,
    },
  },
  {
    id: "small-c",
    provider: "google",
    displayName: "Small C",
    tier: "small",
    inputPer1M: 0.2,
    outputPer1M: 0.6,
    supportsCaching: true,
    cacheReadPer1M: 0.02,
    supportsBatch: true,
    batchDiscount: 0.5,
    capabilityScoreByTask: {
      chat: 1,
      classification_extraction: 2,
      summarisation: 1,
      code_generation: 1,
      rag_qa: 1,
      agentic_multistep: 1,
    },
  },
];

const BASE_LINE: WorkloadLine = {
  id: "l1",
  label: "Support bot",
  currentProvider: "openai",
  currentModelId: "frontier-a",
  requestsPerMonth: 100_000,
  avgInputTokens: 2000,
  avgOutputTokens: 500,
  taskType: "chat",
  qualityRequirement: "good_enough",
  repeatedPrefixShare: 0.6,
  batchableShare: 0.5,
};

describe("cost engine", () => {
  it("calculates exact baseline monthly cost from token prices", () => {
    const result = calculateLineResult(BASE_LINE, FIXTURE_MODELS);
    // Input: 200M * $10/1M = $2000; Output: 50M * $40/1M = $2000 => $4000
    expect(result.currentMonthlyCost).toBe(4000);
  });

  it("never double-counts overlapping levers", () => {
    const result = calculateLineResult(BASE_LINE, FIXTURE_MODELS);
    const leverSum =
      result.levers.downgrade +
      result.levers.routing +
      result.levers.caching +
      result.levers.batch +
      result.levers.committedCapacity;

    expect(Math.abs(leverSum - result.monthlySavings)).toBeLessThanOrEqual(
      0.05,
    );
  });

  it("downgrades to the cheapest qualifying model for the task", () => {
    const result = calculateLineResult(
      { ...BASE_LINE, qualityRequirement: "cheapest_that_works" },
      FIXTURE_MODELS,
    );
    expect(result.recommendedModel.id).toBe("small-c");
  });

  it("does not apply routing when primary model is already small", () => {
    const result = calculateLineResult(
      { ...BASE_LINE, qualityRequirement: "cheapest_that_works" },
      FIXTURE_MODELS,
    );
    expect(result.levers.routing).toBe(0);
  });

  it("skips batch discount when batchableShare is 0", () => {
    const result = calculateLineResult(
      { ...BASE_LINE, batchableShare: 0 },
      FIXTURE_MODELS,
    );
    expect(result.levers.batch).toBe(0);
  });

  it("runs cleanly against the real 19-model catalog and aggregates multi-line savings", () => {
    const report = calculateCostReport(
      [
        {
          ...BASE_LINE,
          currentProvider: "openai",
          currentModelId: "gpt-6.3-astra",
        },
        {
          ...BASE_LINE,
          id: "l2",
          label: "Nightly tagging",
          currentProvider: "anthropic",
          currentModelId: "claude-opus-5-5",
          taskType: "classification_extraction",
          qualityRequirement: "cheapest_that_works",
          batchableShare: 1,
        },
      ],
      MODEL_CATALOG,
    );

    expect(report.lines).toHaveLength(2);
    expect(report.optimizedMonthlySpend).toBeLessThan(
      report.currentMonthlySpend,
    );
    expect(report.annualSavings).toBeCloseTo(report.monthlySavings * 12, 1);
  });
});
