"use client";

import { useEffect, useState } from "react";
import { Plus, Sparkles, Trash2, AlertCircle, RotateCcw } from "lucide-react";
import { MODEL_CATALOG } from "@/lib/engine/models";
import {
  ProviderId,
  QualityRequirement,
  TaskType,
  WorkloadLine,
} from "@/lib/engine/types";

const STORAGE_KEY = "spendlens_workload_v1";

const PROVIDER_LABELS: Record<ProviderId, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google (Gemini)",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Groq (Open-Weight)",
};

const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat / Assistant",
  classification_extraction: "Classification / Extraction",
  summarisation: "Summarisation",
  code_generation: "Code Generation",
  rag_qa: "RAG / Q&A",
  agentic_multistep: "Agentic / Multi-step",
};

const QUALITY_LABELS: Record<QualityRequirement, string> = {
  must_stay_frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest_that_works: "Cheapest that works",
};

const DEFAULT_LINE: WorkloadLine = {
  id: "line-1",
  label: "Support bot",
  currentProvider: "openai",
  currentModelId: "gpt-6.3-astra",
  requestsPerMonth: 40_000,
  avgInputTokens: 2000,
  avgOutputTokens: 400,
  taskType: "chat",
  qualityRequirement: "good_enough",
  repeatedPrefixShare: 0.6,
  batchableShare: 0.1,
};

interface Props {
  onCalculate: (lines: WorkloadLine[]) => void;
}

export function WorkloadForm({ onCalculate }: Props) {
  const [lines, setLines] = useState<WorkloadLine[]>([DEFAULT_LINE]);
  const [inferredByLine, setInferredByLine] = useState<
    Record<string, string[]>
  >({});
  const [description, setDescription] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [intakeNotice, setIntakeNotice] = useState<{
    type: "error" | "info";
    text: string;
  } | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Restore saved form state across page reloads
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setLines(parsed);
          }
        }
      } catch {
        // Ignore corrupt localStorage
      } finally {
        setHydrated(true);
      }
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Ignore storage quota errors
    }
  }, [lines, hydrated]);

  async function handlePlainEnglishParse() {
    if (!description.trim()) return;
    setIsParsing(true);
    setIntakeNotice(null);

    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const json = await res.json();

      if (!res.ok || json.fallback || !json.data?.lines) {
        setIntakeNotice({
          type: "error",
          text:
            json.error ||
            "AI intake couldn't parse that description. Please edit the manual form below.",
        });
        return;
      }

      const nextInferred: Record<string, string[]> = {};
      const nextLines: WorkloadLine[] = json.data.lines.map(
        (item: WorkloadLine & { inferredFields?: string[] }, idx: number) => {
          const id = `line-${Date.now()}-${idx}`;
          if (item.inferredFields?.length) {
            nextInferred[id] = item.inferredFields;
          }
          const { inferredFields: _unused, ...clean } = item;
          void _unused;
          return { ...clean, id };
        },
      );

      setLines(nextLines);
      setInferredByLine(nextInferred);
      setIntakeNotice({
        type: "info",
        text:
          json.data.assumptionsSummary ||
          "Extracted! Review and adjust any fields marked 'inferred' before calculating.",
      });
    } catch {
      setIntakeNotice({
        type: "error",
        text: "Network error reaching AI intake. Please fill in the manual form below.",
      });
    } finally {
      setIsParsing(false);
    }
  }

  function updateLine(id: string, patch: Partial<WorkloadLine>) {
    setLines((prev) =>
      prev.map((line) => {
        if (line.id !== id) return line;
        if (
          patch.currentProvider &&
          patch.currentProvider !== line.currentProvider
        ) {
          const firstModel = MODEL_CATALOG.find(
            (m) => m.provider === patch.currentProvider,
          );
          return {
            ...line,
            ...patch,
            currentModelId: firstModel?.id ?? line.currentModelId,
          };
        }
        return { ...line, ...patch };
      }),
    );
  }

  function addLine() {
    setLines((prev) => [
      ...prev,
      {
        ...DEFAULT_LINE,
        id: `line-${Date.now()}`,
        label: `Workload ${prev.length + 1}`,
        taskType: "classification_extraction",
        qualityRequirement: "cheapest_that_works",
        batchableShare: 0.8,
      },
    ]);
  }

  function removeLine(id: string) {
    setLines((prev) =>
      prev.length > 1 ? prev.filter((l) => l.id !== id) : prev,
    );
  }

  function handleReset() {
    setLines([DEFAULT_LINE]);
    setInferredByLine({});
    setIntakeNotice(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  function isInferred(lineId: string, field: string) {
    return inferredByLine[lineId]?.includes(field) ?? false;
  }

  function InferredBadge({ show }: { show: boolean }) {
    if (!show) return null;
    return (
      <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
        inferred
      </span>
    );
  }

  return (
    <div className="space-y-8">
      {/* Plain-English AI Intake */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          <label
            htmlFor="plain-english-intake"
            className="text-sm font-semibold text-slate-900"
          >
            Describe your LLM workload in plain English (optional)
          </label>
        </div>
        <textarea
          id="plain-english-intake"
          rows={3}
          maxLength={1500}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder='e.g. "We run a support bot on GPT-6.3 Astra, about 40k chats a month with a long system prompt, and a nightly job that tags 200k tickets on Claude Opus 5.5."'
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            {description.length}/1500 chars · You&apos;ll review inferred values
            before any math runs
          </span>
          <button
            type="button"
            onClick={handlePlainEnglishParse}
            disabled={isParsing || !description.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {isParsing ? "Extracting..." : "Auto-fill form"}
          </button>
        </div>

        {intakeNotice && (
          <div
            role="status"
            className={`mt-4 flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-sm ${
              intakeNotice.type === "error"
                ? "border-rose-200 bg-rose-50 text-rose-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <p>{intakeNotice.text}</p>
          </div>
        )}
      </section>

      {/* Manual Workload Lines */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Your workloads ({lines.length})
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>

        {lines.map((line) => {
          const providerModels = MODEL_CATALOG.filter(
            (m) => m.provider === line.currentProvider,
          );

          return (
            <div
              key={line.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-4 flex items-center justify-between gap-4">
                <input
                  aria-label="Workload name"
                  type="text"
                  value={line.label}
                  onChange={(e) =>
                    updateLine(line.id, { label: e.target.value })
                  }
                  className="w-full max-w-xs border-b border-transparent pb-0.5 text-base font-semibold text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
                {lines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLine(line.id)}
                    aria-label={`Remove ${line.label}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Provider
                    <InferredBadge
                      show={isInferred(line.id, "currentProvider")}
                    />
                  </label>
                  <select
                    value={line.currentProvider}
                    onChange={(e) =>
                      updateLine(line.id, {
                        currentProvider: e.target.value as ProviderId,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  >
                    {Object.entries(PROVIDER_LABELS).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Current model
                    <InferredBadge
                      show={isInferred(line.id, "currentModelId")}
                    />
                  </label>
                  <select
                    value={line.currentModelId}
                    onChange={(e) =>
                      updateLine(line.id, { currentModelId: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  >
                    {providerModels.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.displayName} (${m.inputPer1M}/${m.outputPer1M} per
                        1M)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Requests / month
                    <InferredBadge
                      show={isInferred(line.id, "requestsPerMonth")}
                    />
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={line.requestsPerMonth}
                    onChange={(e) =>
                      updateLine(line.id, {
                        requestsPerMonth: Math.max(
                          1,
                          Number(e.target.value) || 0,
                        ),
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Avg input tokens / req
                    <InferredBadge
                      show={isInferred(line.id, "avgInputTokens")}
                    />
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={line.avgInputTokens}
                    onChange={(e) =>
                      updateLine(line.id, {
                        avgInputTokens: Math.max(
                          1,
                          Number(e.target.value) || 0,
                        ),
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Avg output tokens / req
                    <InferredBadge
                      show={isInferred(line.id, "avgOutputTokens")}
                    />
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={line.avgOutputTokens}
                    onChange={(e) =>
                      updateLine(line.id, {
                        avgOutputTokens: Math.max(
                          1,
                          Number(e.target.value) || 0,
                        ),
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Task type
                    <InferredBadge show={isInferred(line.id, "taskType")} />
                  </label>
                  <select
                    value={line.taskType}
                    onChange={(e) =>
                      updateLine(line.id, {
                        taskType: e.target.value as TaskType,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  >
                    {Object.entries(TASK_LABELS).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Quality requirement
                    <InferredBadge
                      show={isInferred(line.id, "qualityRequirement")}
                    />
                  </label>
                  <select
                    value={line.qualityRequirement}
                    onChange={(e) =>
                      updateLine(line.id, {
                        qualityRequirement: e.target
                          .value as QualityRequirement,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  >
                    {Object.entries(QUALITY_LABELS).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 flex items-center justify-between text-xs font-medium text-slate-700">
                    <span>
                      Repeated prefix (caching)
                      <InferredBadge
                        show={isInferred(line.id, "repeatedPrefixShare")}
                      />
                    </span>
                    <span className="font-semibold text-slate-900">
                      {Math.round(line.repeatedPrefixShare * 100)}%
                    </span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(line.repeatedPrefixShare * 100)}
                    onChange={(e) =>
                      updateLine(line.id, {
                        repeatedPrefixShare: Number(e.target.value) / 100,
                      })
                    }
                    className="w-full accent-emerald-600"
                  />
                </div>

                <div>
                  <label className="mb-1 flex items-center justify-between text-xs font-medium text-slate-700">
                    <span>
                      Can wait 24h (batching)
                      <InferredBadge
                        show={isInferred(line.id, "batchableShare")}
                      />
                    </span>
                    <span className="font-semibold text-slate-900">
                      {Math.round(line.batchableShare * 100)}%
                    </span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(line.batchableShare * 100)}
                    onChange={(e) =>
                      updateLine(line.id, {
                        batchableShare: Number(e.target.value) / 100,
                      })
                    }
                    className="w-full accent-emerald-600"
                  />
                </div>
              </div>
            </div>
          );
        })}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={addLine}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add another workload
          </button>

          <button
            type="button"
            onClick={() => onCalculate(lines)}
            className="rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            Calculate my savings
          </button>
        </div>
      </section>
    </div>
  );
}
