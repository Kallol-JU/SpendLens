"use client";

import { useEffect, useRef, useState } from "react";
import {
  Plus,
  Sparkles,
  Trash2,
  AlertCircle,
  RotateCcw,
  Mic,
  MicOff,
  ArrowRight,
  Wand2,
} from "lucide-react";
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

const QUICK_PRESETS: {
  label: string;
  prompt: string;
  lines: WorkloadLine[];
}[] = [
  {
    label: "Support bot + tagging",
    prompt:
      "We run a support bot on GPT-6.3 Astra (40k chats/mo with a long system prompt) and a nightly job tagging 200k tickets on Claude Opus 5.5.",
    lines: [
      { ...DEFAULT_LINE, id: "preset-sup-1" },
      {
        id: "preset-sup-2",
        label: "Nightly ticket tagging",
        currentProvider: "anthropic",
        currentModelId: "claude-opus-5-5",
        requestsPerMonth: 200_000,
        avgInputTokens: 600,
        avgOutputTokens: 80,
        taskType: "classification_extraction",
        qualityRequirement: "cheapest_that_works",
        repeatedPrefixShare: 0.5,
        batchableShare: 1,
      },
    ],
  },
  {
    label: "RAG Q&A app",
    prompt:
      "Internal RAG knowledge assistant on Claude Sonnet 5.5 handling 100k queries/mo with repeated policy docs.",
    lines: [
      {
        id: "preset-rag-1",
        label: "Internal RAG assistant",
        currentProvider: "anthropic",
        currentModelId: "claude-sonnet-5-5",
        requestsPerMonth: 100_000,
        avgInputTokens: 4500,
        avgOutputTokens: 500,
        taskType: "rag_qa",
        qualityRequirement: "good_enough",
        repeatedPrefixShare: 0.75,
        batchableShare: 0,
      },
    ],
  },
  {
    label: "Nightly summariser",
    prompt:
      "Batch summarisation of 80k call transcripts/mo on Gemini 4 Carbon overnight.",
    lines: [
      {
        id: "preset-sum-1",
        label: "Call transcript summaries",
        currentProvider: "google",
        currentModelId: "gemini-4-carbon",
        requestsPerMonth: 80_000,
        avgInputTokens: 6000,
        avgOutputTokens: 600,
        taskType: "summarisation",
        qualityRequirement: "good_enough",
        repeatedPrefixShare: 0.2,
        batchableShare: 1,
      },
    ],
  },
];

// Minimal typings for the browser Web Speech API
interface SpeechRecognitionEventLike {
  results: {
    [index: number]: { [index: number]: { transcript: string } };
    length: number;
  };
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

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
  const [isListening, setIsListening] = useState(false);
  const [intakeNotice, setIntakeNotice] = useState<{
    type: "error" | "info";
    text: string;
  } | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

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

  function toggleVoiceInput() {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setIntakeNotice({
        type: "error",
        text: "Voice input isn't supported in this browser. Try Chrome or Edge, or pick a quick preset below.",
      });
      return;
    }

    const recognition = new SpeechRec();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + " ";
      }
      setDescription((prev) =>
        `${prev ? prev + " " : ""}${transcript.trim()}`.slice(0, 1500),
      );
      setIntakeNotice({
        type: "info",
        text: "Captured your voice! Click Auto-fill form to extract workload fields.",
      });
    };

    recognition.onerror = () => {
      setIsListening(false);
      setIntakeNotice({
        type: "error",
        text: "Couldn't access the microphone. Check browser permissions or type below.",
      });
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIntakeNotice(null);
    setIsListening(true);
    recognition.start();
  }

  function applyPreset(preset: (typeof QUICK_PRESETS)[number]) {
    setDescription(preset.prompt);
    setLines(preset.lines);
    setInferredByLine({});
    setIntakeNotice({
      type: "info",
      text: `Loaded "${preset.label}" preset — tweak any value or jump straight to Calculate.`,
    });
  }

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
    setDescription("");
    localStorage.removeItem(STORAGE_KEY);
  }

  function isInferred(lineId: string, field: string) {
    return inferredByLine[lineId]?.includes(field) ?? false;
  }

  function InferredBadge({ show }: { show: boolean }) {
    if (!show) return null;
    return (
      <span className="ml-1.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
        inferred
      </span>
    );
  }

  return (
    <div className="space-y-8">
      {/* Voice + Plain-English AI Intake Card */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 ring-1 ring-slate-950/5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <label
              htmlFor="plain-english-intake"
              className="text-sm font-semibold text-slate-900"
            >
              Tell us about your stack — by voice or text
            </label>
          </div>
          <span className="text-[11px] font-medium text-slate-500">
            Optional · Powered by AI extraction
          </span>
        </div>

        <div className="relative">
          <textarea
            id="plain-english-intake"
            rows={3}
            maxLength={1500}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder='Tap the mic and speak — e.g. "We run a support bot on GPT-6.3 Astra, about 40k chats a month with a long system prompt..."'
            className={`w-full rounded-xl border bg-slate-50/70 px-4 py-3 pr-14 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 ${
              isListening
                ? "border-rose-400 ring-2 ring-rose-500/20"
                : "border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20"
            }`}
          />
          <button
            type="button"
            onClick={toggleVoiceInput}
            aria-label={isListening ? "Stop voice input" : "Start voice input"}
            title={isListening ? "Stop listening" : "Speak your workload"}
            className={`absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full transition ${
              isListening
                ? "animate-pulse bg-rose-600 text-white shadow-md shadow-rose-500/30"
                : "bg-white text-slate-600 shadow-sm ring-1 ring-slate-200 hover:bg-emerald-50 hover:text-emerald-700 hover:ring-emerald-200"
            }`}
          >
            {isListening ? (
              <MicOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Mic className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Quick presets + submit bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
              <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
              Try:
            </span>
            {QUICK_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset)}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handlePlainEnglishParse}
            disabled={isParsing || !description.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Sparkles
              className="h-3.5 w-3.5 text-emerald-400"
              aria-hidden="true"
            />
            {isParsing ? "Extracting..." : "Auto-fill form"}
          </button>
        </div>

        {isListening && (
          <p className="mt-3 flex items-center gap-2 text-xs font-medium text-rose-600">
            <span className="h-2 w-2 animate-ping rounded-full bg-rose-500" />
            Listening… speak naturally about your models and monthly volume,
            then tap the mic again to stop.
          </p>
        )}

        {intakeNotice && (
          <div
            role="status"
            className={`mt-4 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-sm ${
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
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            Your workloads{" "}
            <span className="ml-1 rounded-full bg-slate-200/80 px-2 py-0.5 text-xs font-semibold text-slate-700">
              {lines.length}
            </span>
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-200/60 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>

        {lines.map((line, index) => {
          const providerModels = MODEL_CATALOG.filter(
            (m) => m.provider === line.currentProvider,
          );

          return (
            <div
              key={line.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-slate-300"
            >
              <div className="mb-5 flex items-center justify-between gap-4 border-b border-slate-100 pb-3.5">
                <div className="flex flex-1 items-center gap-2.5">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-900 text-[11px] font-bold text-white">
                    {index + 1}
                  </span>
                  <input
                    aria-label="Workload name"
                    type="text"
                    value={line.label}
                    onChange={(e) =>
                      updateLine(line.id, { label: e.target.value })
                    }
                    className="w-full max-w-sm border-b border-transparent pb-0.5 text-base font-semibold text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                {lines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLine(line.id)}
                    aria-label={`Remove ${line.label}`}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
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
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-none"
                  >
                    {Object.entries(PROVIDER_LABELS).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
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
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-none"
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
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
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
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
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
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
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
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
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
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-none"
                  >
                    {Object.entries(TASK_LABELS).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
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
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-none"
                  >
                    {Object.entries(QUALITY_LABELS).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5">
                  <label className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span>
                      Repeated prefix (caching)
                      <InferredBadge
                        show={isInferred(line.id, "repeatedPrefixShare")}
                      />
                    </span>
                    <span className="font-mono font-bold text-emerald-700">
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

                <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5">
                  <label className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span>
                      Can wait 24h (batching)
                      <InferredBadge
                        show={isInferred(line.id, "batchableShare")}
                      />
                    </span>
                    <span className="font-mono font-bold text-emerald-700">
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
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add another workload
          </button>

          <button
            type="button"
            onClick={() => onCalculate(lines)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:from-emerald-500 hover:to-teal-500"
          >
            Calculate my savings
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
