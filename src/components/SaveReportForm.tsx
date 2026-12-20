"use client";

import { useRef, useState } from "react";
import { Check, Copy, ExternalLink, Mail, Mic, MicOff } from "lucide-react";
import { CostReport } from "@/lib/engine/types";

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

function extractSpokenEmail(text: string): string | null {
  // Normalize common spoken patterns: "at" -> "@", "dot" -> "."
  const normalized = text
    .toLowerCase()
    .replace(/\s+at\s+/g, "@")
    .replace(/\s+dot\s+/g, ".")
    .replace(/\s+@\s+/g, "@")
    .replace(/\s+\.\s+/g, ".");
  const match = normalized.match(/[\w.+-]+@[\w-]+\.[\w.-]+/);
  return match ? match[0].replace(/[.,;!?]+$/, "") : null;
}

function detectSpendBand(text: string): string | undefined {
  const lower = text.toLowerCase();
  if (/50\s*k|50,000|over 50/.test(lower)) return "over_50k";
  if (/10\s*k|10,000|20\s*k|30\s*k/.test(lower)) return "10k_to_50k";
  if (/2\s*k|5\s*k|2,000|5,000/.test(lower)) return "2k_to_10k";
  if (/500|1\s*k|1,000/.test(lower)) return "500_to_2k";
  if (/under 500|less than 500/.test(lower)) return "under_500";
  return undefined;
}

interface Props {
  report: CostReport;
  defaultPriceAlerts: boolean;
}

export function SaveReportForm({ report, defaultPriceAlerts }: Props) {
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [monthlySpendBand, setMonthlySpendBand] = useState("");
  const [wantsPriceAlerts, setWantsPriceAlerts] = useState(defaultPriceAlerts);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  async function saveReport(payload: {
    email: string;
    companyName?: string;
    role?: string;
    monthlySpendBand?: string;
    wantsPriceAlerts: boolean;
  }) {
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: payload.email.trim(),
          companyName: payload.companyName?.trim() || undefined,
          role: payload.role?.trim() || undefined,
          monthlySpendBand: payload.monthlySpendBand || undefined,
          wantsPriceAlerts: payload.wantsPriceAlerts,
          report,
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json.error || "Could not save your report. Please try again.");
        return;
      }

      setShareUrl(json.shareUrl);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await saveReport({
      email,
      companyName,
      role,
      monthlySpendBand,
      wantsPriceAlerts,
    });
  }

  function toggleVoiceCommand() {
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
      setError(
        "Voice commands aren't supported in this browser. Try Chrome or Edge.",
      );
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
      const clean = transcript.trim();
      const extractedEmail = extractSpokenEmail(clean);
      const detectedBand = detectSpendBand(clean);
      const wantsAlerts = /alert|price drop|notify/i.test(clean)
        ? true
        : wantsPriceAlerts;

      if (detectedBand) setMonthlySpendBand(detectedBand);
      if (wantsAlerts) setWantsPriceAlerts(true);

      if (extractedEmail) {
        setEmail(extractedEmail);
        setVoiceStatus(
          `Heard "${clean}" → saving & emailing ${extractedEmail}...`,
        );
        // Auto-save when the user explicitly says save/send/email with a valid address
        if (/save|send|email|mail/i.test(clean)) {
          void saveReport({
            email: extractedEmail,
            companyName,
            role,
            monthlySpendBand: detectedBand || monthlySpendBand,
            wantsPriceAlerts: wantsAlerts,
          });
        }
      } else {
        setVoiceStatus(
          `Heard "${clean}", but didn't catch an email address. Try: "email me at name at company dot com".`,
        );
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      setError(
        "Microphone access failed. Check permissions or type your email below.",
      );
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setError(null);
    setVoiceStatus('Listening… say "Save and email me at you@company.com"');
    setIsListening(true);
    recognition.start();
  }

  async function copyLink() {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (shareUrl) {
    return (
      <section
        id="save-report"
        className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6"
      >
        <div className="flex items-start gap-3">
          <div className="rounded-full bg-emerald-600 p-1.5 text-white">
            <Check className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="w-full space-y-3">
            <div>
              <h2 className="text-lg font-semibold text-emerald-950">
                Report saved! Your shareable link is ready
              </h2>
              <p className="text-sm text-emerald-900">
                We emailed a copy to <strong>{email}</strong>. Your email and
                company name are stripped from the public link below.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                readOnly
                value={shareUrl}
                aria-label="Shareable report URL"
                className="flex-1 rounded-lg border border-emerald-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                {copied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                {copied ? "Copied" : "Copy"}
              </button>
              <a
                href={shareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-4 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-100"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Open
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="save-report"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-slate-900">
            {defaultPriceAlerts
              ? "Get alerted when prices drop for your stack"
              : "Save & share this report"}
          </h2>
        </div>

        <button
          type="button"
          onClick={toggleVoiceCommand}
          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            isListening
              ? "animate-pulse bg-rose-600 text-white shadow-md shadow-rose-500/20"
              : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
          }`}
        >
          {isListening ? (
            <>
              <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
              Stop listening
            </>
          ) : (
            <>
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              Say &quot;email me at…&quot;
            </>
          )}
        </button>
      </div>

      <p className="mb-4 text-sm text-slate-600">
        Tired of typing? Tap the mic and say{" "}
        <span className="font-medium text-slate-800">
          &quot;save and email me at you@company.com&quot;
        </span>{" "}
        — or fill the form below. Share links strip your email and company name
        automatically.
      </p>

      {voiceStatus && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-900"
        >
          {voiceStatus}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="lead-email"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Work email *
            </label>
            <input
              id="lead-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="lead-company"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Company name (optional)
            </label>
            <input
              id="lead-company"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Acme Inc."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="lead-role"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Role (optional)
            </label>
            <input
              id="lead-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="CTO, Founding Engineer, etc."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="lead-spend"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Monthly LLM spend band (optional)
            </label>
            <select
              id="lead-spend"
              value={monthlySpendBand}
              onChange={(e) => setMonthlySpendBand(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            >
              <option value="">Select band...</option>
              <option value="under_500">Under $500 / mo</option>
              <option value="500_to_2k">$500 – $2,000 / mo</option>
              <option value="2k_to_10k">$2,000 – $10,000 / mo</option>
              <option value="10k_to_50k">$10,000 – $50,000 / mo</option>
              <option value="over_50k">Over $50,000 / mo</option>
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={wantsPriceAlerts}
            onChange={(e) => setWantsPriceAlerts(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 accent-emerald-600"
          />
          Email me if provider prices drop for the models in my stack
        </label>

        {error && (
          <p role="alert" className="text-sm font-medium text-rose-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50"
        >
          {submitting ? "Saving..." : "Email me this report & get share link"}
        </button>
      </form>
    </section>
  );
}
