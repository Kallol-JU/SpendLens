export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export type ModelTier = "flagship" | "mid" | "small";

export type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarisation"
  | "code_generation"
  | "rag_qa"
  | "agentic_multistep";

export type QualityRequirement =
  | "must_stay_frontier"
  | "good_enough"
  | "cheapest_that_works";

export interface ModelSpec {
  id: string;
  provider: ProviderId;
  displayName: string;
  tier: ModelTier;
  /** USD per 1M input tokens */
  inputPer1M: number;
  /** USD per 1M output tokens */
  outputPer1M: number;
  /** Prompt caching support & USD per 1M tokens */
  supportsCaching: boolean;
  cacheReadPer1M?: number;
  cacheWritePer1M?: number;
  /** Batch API support & discount fraction (e.g., 0.5 for 50% off) */
  supportsBatch: boolean;
  batchDiscount?: number;
  /** Quality tier this model satisfies per task (3 = frontier, 2 = mid, 1 = small/basic) */
  capabilityScoreByTask: Record<TaskType, 1 | 2 | 3>;
}

export interface WorkloadLine {
  id: string;
  label: string;
  currentProvider: ProviderId;
  currentModelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  /** 0 to 1 fraction of input tokens that are a repeated prefix */
  repeatedPrefixShare: number;
  /** 0 to 1 fraction of requests that can wait up to 24h */
  batchableShare: number;
}

export interface LeverBreakdown {
  downgrade: number;
  routing: number;
  caching: number;
  batch: number;
  committedCapacity: number;
}

export interface ModelOptionSummary {
  model: ModelSpec;
  monthlyCost: number;
  savingsVsCurrent: number;
  tradeOff: string;
}

export interface LineResult {
  lineId: string;
  label: string;
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  recommendedModel: ModelSpec;
  levers: LeverBreakdown;
  reason: string;
  topThreeOptions: ModelOptionSummary[];
}

export interface CostReport {
  currentMonthlySpend: number;
  optimizedMonthlySpend: number;
  monthlySavings: number;
  annualSavings: number;
  totalLevers: LeverBreakdown;
  lines: LineResult[];
}
