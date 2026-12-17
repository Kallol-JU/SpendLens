import {
  CostReport,
  LeverBreakdown,
  LineResult,
  ModelOptionSummary,
  ModelSpec,
  QualityRequirement,
  TaskType,
  WorkloadLine,
} from "./types";

const METERLINE_COMMITTED_DISCOUNT = 0.2;
const ROUTING_EASY_SHARE = 0.6;
const MIXED_TASKS: ReadonlySet<TaskType> = new Set([
  "chat",
  "rag_qa",
  "agentic_multistep",
]);

function requiredScore(req: QualityRequirement): 1 | 2 | 3 {
  if (req === "must_stay_frontier") return 3;
  if (req === "good_enough") return 2;
  return 1;
}

function baseMonthlyCost(model: ModelSpec, line: WorkloadLine): number {
  const inputTokens = line.requestsPerMonth * line.avgInputTokens;
  const outputTokens = line.requestsPerMonth * line.avgOutputTokens;
  return (
    (inputTokens / 1_000_000) * model.inputPer1M +
    (outputTokens / 1_000_000) * model.outputPer1M
  );
}

/**
 * Applies prompt caching on a single model's token rates.
 * Assumes repeated prefix hits the cache read rate (amortizing writes across ~50 reads).
 */
function applyCachingCost(
  model: ModelSpec,
  line: WorkloadLine,
  requestsShare: number,
): number {
  const fullInput = line.requestsPerMonth * requestsShare * line.avgInputTokens;
  const fullOutput =
    line.requestsPerMonth * requestsShare * line.avgOutputTokens;
  const outputCost = (fullOutput / 1_000_000) * model.outputPer1M;

  if (!model.supportsCaching || model.cacheReadPer1M === undefined) {
    return (fullInput / 1_000_000) * model.inputPer1M + outputCost;
  }

  const clampedPrefix = Math.min(Math.max(line.repeatedPrefixShare, 0), 1);
  const cachedInput = fullInput * clampedPrefix;
  const uncachedInput = fullInput - cachedInput;

  const writePer1M = model.cacheWritePer1M ?? model.inputPer1M;
  const effectiveCacheRate =
    model.cacheReadPer1M + (writePer1M - model.cacheReadPer1M) / 50;

  return (
    (uncachedInput / 1_000_000) * model.inputPer1M +
    (cachedInput / 1_000_000) * effectiveCacheRate +
    outputCost
  );
}

function applyBatchCost(
  costBeforeBatch: number,
  model: ModelSpec,
  batchableShare: number,
): number {
  if (!model.supportsBatch || !model.batchDiscount) return costBeforeBatch;
  const clampedBatch = Math.min(Math.max(batchableShare, 0), 1);
  return costBeforeBatch * (1 - clampedBatch * model.batchDiscount);
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function calculateLineResult(
  line: WorkloadLine,
  catalog: ModelSpec[],
): LineResult {
  const currentModel = catalog.find((m) => m.id === line.currentModelId);
  if (!currentModel) {
    throw new Error(`Unknown current model: ${line.currentModelId}`);
  }

  const minScore = requiredScore(line.qualityRequirement);
  const qualifying = catalog
    .filter((m) => m.capabilityScoreByTask[line.taskType] >= minScore)
    .sort((a, b) => baseMonthlyCost(a, line) - baseMonthlyCost(b, line));

  if (qualifying.length === 0) {
    throw new Error(`No qualifying model found for task ${line.taskType}`);
  }

  // Baseline (C0)
  const c0 = baseMonthlyCost(currentModel, line);

  // Lever 1: Model downgrade (never recommend a model more expensive than current)
  const cheapestQualifying = qualifying[0];
  const primaryModel =
    baseMonthlyCost(cheapestQualifying, line) < c0
      ? cheapestQualifying
      : currentModel;
  const c1 = baseMonthlyCost(primaryModel, line);
  const downgrade = Math.max(0, c0 - c1);

  // Lever 2: Smart routing (mixed workloads where primary isn't already small)
  const cheapestSmall = catalog
    .filter((m) => m.tier === "small")
    .sort((a, b) => baseMonthlyCost(a, line) - baseMonthlyCost(b, line))[0];

  const canRoute =
    MIXED_TASKS.has(line.taskType) &&
    primaryModel.tier !== "small" &&
    cheapestSmall !== undefined &&
    baseMonthlyCost(cheapestSmall, line) < c1;

  const easyShare = canRoute ? ROUTING_EASY_SHARE : 0;
  const hardShare = 1 - easyShare;

  const c2 = canRoute
    ? hardShare * c1 + easyShare * baseMonthlyCost(cheapestSmall, line)
    : c1;
  const routing = Math.max(0, c1 - c2);

  // Lever 3: Prompt caching on the TARGET model(s) — never double-counts downgrade/routing
  const c3Hard = applyCachingCost(primaryModel, line, hardShare);
  const c3Easy = canRoute
    ? applyCachingCost(cheapestSmall, line, easyShare)
    : 0;
  const c3 = c3Hard + c3Easy;
  const caching = Math.max(0, c2 - c3);

  // Lever 4: Batch pricing on remaining post-cache cost
  const c4Hard = applyBatchCost(c3Hard, primaryModel, line.batchableShare);
  const c4Easy = canRoute
    ? applyBatchCost(c3Easy, cheapestSmall, line.batchableShare)
    : 0;
  const c4 = c4Hard + c4Easy;
  const batch = Math.max(0, c3 - c4);

  // Lever 5: Meterline flat 20% committed capacity discount on C4
  const c5 = c4 * (1 - METERLINE_COMMITTED_DISCOUNT);
  const committedCapacity = Math.max(0, c4 - c5);

  const levers: LeverBreakdown = {
    downgrade: round2(downgrade),
    routing: round2(routing),
    caching: round2(caching),
    batch: round2(batch),
    committedCapacity: round2(committedCapacity),
  };

  const monthlySavings = round2(c0 - c5);
  const topThreeOptions: ModelOptionSummary[] = qualifying
    .slice(0, 3)
    .map((model) => {
      const cost = baseMonthlyCost(model, line);
      const diff = round2(c0 - cost);
      return {
        model,
        monthlyCost: round2(cost),
        savingsVsCurrent: diff,
        tradeOff:
          model.id === currentModel.id
            ? "Your current model (no migration needed)."
            : model.tier === "flagship"
              ? "Frontier quality; highest cost among options."
              : model.tier === "mid"
                ? "Balanced quality and cost for most production traffic."
                : "Lowest cost and latency; test edge cases before migrating.",
      };
    });

  const reason =
    primaryModel.id === currentModel.id
      ? `${currentModel.displayName} is already the cheapest qualifying model for this requirement; savings come from usage levers.`
      : `Switching from ${currentModel.displayName} to ${primaryModel.displayName} meets your "${line.qualityRequirement.replaceAll("_", " ")}" bar at lower per-token cost.`;

  return {
    lineId: line.id,
    label: line.label,
    currentMonthlyCost: round2(c0),
    optimizedMonthlyCost: round2(c5),
    monthlySavings,
    annualSavings: round2(monthlySavings * 12),
    recommendedModel: primaryModel,
    levers,
    reason,
    topThreeOptions,
  };
}

export function calculateCostReport(
  lines: WorkloadLine[],
  catalog: ModelSpec[],
): CostReport {
  const lineResults = lines.map((line) => calculateLineResult(line, catalog));

  const currentMonthlySpend = round2(
    lineResults.reduce((sum, l) => sum + l.currentMonthlyCost, 0),
  );
  const optimizedMonthlySpend = round2(
    lineResults.reduce((sum, l) => sum + l.optimizedMonthlyCost, 0),
  );
  const monthlySavings = round2(currentMonthlySpend - optimizedMonthlySpend);

  const totalLevers: LeverBreakdown = lineResults.reduce(
    (acc, l) => ({
      downgrade: round2(acc.downgrade + l.levers.downgrade),
      routing: round2(acc.routing + l.levers.routing),
      caching: round2(acc.caching + l.levers.caching),
      batch: round2(acc.batch + l.levers.batch),
      committedCapacity: round2(
        acc.committedCapacity + l.levers.committedCapacity,
      ),
    }),
    { downgrade: 0, routing: 0, caching: 0, batch: 0, committedCapacity: 0 },
  );

  return {
    currentMonthlySpend,
    optimizedMonthlySpend,
    monthlySavings,
    annualSavings: round2(monthlySavings * 12),
    totalLevers,
    lines: lineResults,
  };
}
