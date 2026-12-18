import { z } from "zod";

export const ProviderSchema = z.enum([
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "groq",
]);

export const TaskTypeSchema = z.enum([
  "chat",
  "classification_extraction",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic_multistep",
]);

export const QualityRequirementSchema = z.enum([
  "must_stay_frontier",
  "good_enough",
  "cheapest_that_works",
]);

export const InferredFieldSchema = z.enum([
  "currentProvider",
  "currentModelId",
  "requestsPerMonth",
  "avgInputTokens",
  "avgOutputTokens",
  "taskType",
  "qualityRequirement",
  "repeatedPrefixShare",
  "batchableShare",
]);

export const IntakeLineSchema = z.object({
  label: z.string().min(1).max(80),
  currentProvider: ProviderSchema,
  currentModelId: z.string().min(1).max(80),
  requestsPerMonth: z.number().int().positive().max(1_000_000_000),
  avgInputTokens: z.number().int().positive().max(1_000_000),
  avgOutputTokens: z.number().int().positive().max(200_000),
  taskType: TaskTypeSchema,
  qualityRequirement: QualityRequirementSchema,
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
  /** Field names the LLM had to estimate because the user didn't state them */
  inferredFields: z.array(InferredFieldSchema).default([]),
});

export const IntakeResponseSchema = z.object({
  lines: z.array(IntakeLineSchema).min(1).max(10),
  assumptionsSummary: z.string().max(400).optional(),
});

export type IntakeLine = z.infer<typeof IntakeLineSchema>;
export type IntakeResponse = z.infer<typeof IntakeResponseSchema>;
