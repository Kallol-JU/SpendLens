import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicReportById } from "@/lib/db/reports";
import { ArrowRight } from "lucide-react";
export const instant = false;

function formatUsd(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: n >= 100 ? 0 : 2,
  }).format(n);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const saved = await getPublicReportById(id);

  if (!saved) {
    return { title: "Report not found | SpendLens" };
  }

  const annual = formatUsd(saved.report.annualSavings);
  const title = `Save ${annual}/yr on LLM APIs | SpendLens`;
  const description = `Monthly spend drops from ${formatUsd(saved.report.currentMonthlySpend)} to ${formatUsd(saved.report.optimizedMonthlySpend)} with model downgrade, routing, caching, batching, and Meterline committed capacity.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function PublicReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const saved = await getPublicReportById(id);

  if (!saved) {
    notFound();
  }

  const { report } = saved;
  const savingsPct =
    report.currentMonthlySpend > 0
      ? Math.round((report.monthlySavings / report.currentMonthlySpend) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-sm font-bold text-white">
              S
            </span>
            <span className="text-lg font-bold tracking-tight">SpendLens</span>
          </Link>
          <Link
            href="/"
            className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Run your own audit
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Shared Public Report (PII stripped)
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
            Potential annual savings: {formatUsd(report.annualSavings)}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {formatUsd(report.currentMonthlySpend)}/mo →{" "}
            {formatUsd(report.optimizedMonthlySpend)}/mo ({savingsPct}%
            reduction)
          </p>
        </div>

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-medium uppercase text-slate-500">
              Current monthly
            </p>
            <p className="mt-2 text-3xl font-bold">
              {formatUsd(report.currentMonthlySpend)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-medium uppercase text-slate-500">
              Optimised monthly
            </p>
            <p className="mt-2 text-3xl font-bold text-emerald-700">
              {formatUsd(report.optimizedMonthlySpend)}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm">
            <p className="text-xs font-medium uppercase text-emerald-800">
              Annual savings
            </p>
            <p className="mt-2 text-3xl font-bold text-emerald-900">
              {formatUsd(report.annualSavings)}
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Workload breakdown</h2>
          {report.lines.map((line) => (
            <div
              key={line.lineId}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold">{line.label}</h3>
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
                <span className="rounded-xl bg-emerald-50 px-3.5 py-2 text-sm font-bold text-emerald-900">
                  Saves {formatUsd(line.monthlySavings)}/mo
                </span>
              </div>
            </div>
          ))}
        </section>

        <section className="rounded-2xl bg-slate-900 p-8 text-center text-white">
          <h2 className="text-xl font-bold">
            Want to check your own LLM bill?
          </h2>
          <p className="mt-2 text-sm text-slate-300">
            Free, deterministic, and no login required.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Run SpendLens on your stack
          </Link>
        </section>
      </main>
    </div>
  );
}
