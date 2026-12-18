"use client";

import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CheckCircle2,
  PhoneCall,
} from "lucide-react";
import { CostReport } from "@/lib/engine/types";

function formatUsd(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: n >= 100 ? 0 : 2,
  }).format(n);
}

interface Props {
  report: CostReport;
  onEdit: () => void;
}

export function ResultsView({ report, onEdit }: Props) {
  const isHighSavings = report.monthlySavings >= 1000;
  const isAlreadyEfficient = report.monthlySavings < 50;
  const savingsPct =
    report.currentMonthlySpend > 0
      ? Math.round((report.monthlySavings / report.currentMonthlySpend) * 100)
      : 0;

  const leverRows = [
    {
      label: "1. Model downgrade",
      value: report.totalLevers.downgrade,
      color: "bg-emerald-600",
    },
    {
      label: "2. Smart routing (60/40 split)",
      value: report.totalLevers.routing,
      color: "bg-teal-500",
    },
    {
      label: "3. Prompt caching",
      value: report.totalLevers.caching,
      color: "bg-sky-500",
    },
    {
      label: "4. Batch pricing (24h)",
      value: report.totalLevers.batch,
      color: "bg-indigo-500",
    },
    {
      label: "5. Meterline committed (20% off)",
      value: report.totalLevers.committedCapacity,
      color: "bg-slate-900",
    },
  ];

  const maxLever = Math.max(...leverRows.map((l) => l.value), 1);

  return (
    <div className="space-y-8">
      <button
        type="button"
        onClick={onEdit}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Edit workloads
      </button>

      {/* Headline numbers */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Current monthly spend
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {formatUsd(report.currentMonthlySpend)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Optimised monthly spend
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-emerald-700">
            {formatUsd(report.optimizedMonthlySpend)}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-emerald-800">
            Annual savings ({savingsPct}%)
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-emerald-900">
            {formatUsd(report.annualSavings)}
          </p>
        </div>
      </section>

      {/* Conditional CTA Banner */}
      {isHighSavings ? (
        <section className="flex flex-col justify-between gap-4 rounded-2xl bg-slate-900 p-6 text-white sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-400">
              High-impact opportunity
            </p>
            <h2 className="mt-1 text-xl font-bold">
              You could save {formatUsd(report.monthlySavings)}/month (
              {formatUsd(report.annualSavings)}/year)
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Meterline&apos;s routing gateway and flat 20% committed-use
              capacity can automate these switches without rewriting your app.
            </p>
          </div>
          <a
            href="#save-report"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            <PhoneCall className="h-4 w-4" aria-hidden="true" />
            Book a Meterline call
          </a>
        </section>
      ) : isAlreadyEfficient ? (
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Your stack is already pretty efficient
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                We only found {formatUsd(report.monthlySavings)}/month in
                potential savings. We won&apos;t invent savings—want us to ping
                you when model prices drop for your stack?
              </p>
            </div>
          </div>
          <a
            href="#save-report"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            Price-drop alerts
          </a>
        </section>
      ) : null}

      {/* Lever Breakdown Chart */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Savings by lever (sequential, no double-counting)
          </h2>
          <p className="text-sm text-slate-500">
            Each lever applies only to the remaining cost after the previous
            step.
          </p>
        </div>

        <div className="space-y-3.5">
          {leverRows.map((row) => {
            const widthPct = Math.max(
              row.value > 0 ? 2 : 0,
              Math.round((row.value / maxLever) * 100),
            );
            return (
              <div key={row.label} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">
                    {row.label}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {formatUsd(row.value)}/mo
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${row.color}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Per-line Breakdown & Top 3 Options */}
      <section className="space-y-6">
        <h2 className="text-lg font-semibold text-slate-900">
          Per-workload breakdown
        </h2>

        {report.lines.map((line) => (
          <div
            key={line.lineId}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {line.label}
                </h3>
                <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-slate-600">
                  <span>{formatUsd(line.currentMonthlyCost)}/mo</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-slate-400"
                    aria-hidden="true"
                  />
                  <span className="font-medium text-emerald-700">
                    {line.recommendedModel.displayName}
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-slate-400"
                    aria-hidden="true"
                  />
                  <span className="font-semibold text-slate-900">
                    {formatUsd(line.optimizedMonthlyCost)}/mo
                  </span>
                </p>
                <p className="mt-2 text-sm text-slate-600">{line.reason}</p>
              </div>
              <div className="rounded-xl bg-emerald-50 px-3.5 py-2 text-right">
                <p className="text-xs font-medium text-emerald-800">Saves</p>
                <p className="text-lg font-bold text-emerald-900">
                  {formatUsd(line.monthlySavings)}/mo
                </p>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium uppercase text-slate-500">
                    <th className="py-2 pr-4">Top 3 qualifying models</th>
                    <th className="py-2 pr-4">Tier</th>
                    <th className="py-2 pr-4">Base cost/mo</th>
                    <th className="py-2">Trade-off</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {line.topThreeOptions.map((opt) => (
                    <tr key={opt.model.id}>
                      <td className="py-2.5 pr-4 font-medium text-slate-900">
                        {opt.model.displayName}
                      </td>
                      <td className="py-2.5 pr-4 capitalize text-slate-600">
                        {opt.model.tier}
                      </td>
                      <td className="py-2.5 pr-4 text-slate-900">
                        {formatUsd(opt.monthlyCost)}
                      </td>
                      <td className="py-2.5 text-slate-600">{opt.tradeOff}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </section>

      {/* Placeholder anchor for Day 5 lead capture + shareable URL */}
      <section
        id="save-report"
        className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center"
      >
        <p className="text-sm font-medium text-slate-700">
          Save &amp; share report (email capture, database storage, and dynamic
          OG share link) — wiring up next.
        </p>
      </section>
    </div>
  );
}
