"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Mail } from "lucide-react";
import { CostReport } from "@/lib/engine/types";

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
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          companyName: companyName.trim() || undefined,
          role: role.trim() || undefined,
          monthlySpendBand: monthlySpendBand || undefined,
          wantsPriceAlerts,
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
      <div className="mb-4 flex items-center gap-2">
        <Mail className="h-4 w-4 text-emerald-600" aria-hidden="true" />
        <h2 className="text-lg font-semibold text-slate-900">
          {defaultPriceAlerts
            ? "Get alerted when prices drop for your stack"
            : "Save & share this report"}
        </h2>
      </div>
      <p className="mb-5 text-sm text-slate-600">
        We&apos;ll email you a permanent link. Shareable links strip your email
        and company name automatically.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="lead-email"
              className="mb-1 block text-xs font-medium text-slate-700"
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
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="lead-company"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Company name (optional)
            </label>
            <input
              id="lead-company"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Acme Inc."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="lead-role"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Role (optional)
            </label>
            <input
              id="lead-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="CTO, Founding Engineer, etc."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="lead-spend"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Monthly LLM spend band (optional)
            </label>
            <select
              id="lead-spend"
              value={monthlySpendBand}
              onChange={(e) => setMonthlySpendBand(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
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
          className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
        >
          {submitting ? "Saving..." : "Email me this report & get share link"}
        </button>
      </form>
    </section>
  );
}
