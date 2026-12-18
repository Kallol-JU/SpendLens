import { SpendLensApp } from "@/components/SpendLensApp";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-sm font-bold text-white">
              S
            </span>
            <span className="text-lg font-bold tracking-tight">SpendLens</span>
            <span className="hidden rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 sm:inline-block">
              by Meterline
            </span>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Free · No login required
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="mb-8 max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Stop overpaying for LLM API tokens
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Describe your workload or fill in the numbers below. Get a
            deterministic breakdown of cheaper models, routing, prompt caching,
            and batch savings across 6 providers.
          </p>
        </div>

        <SpendLensApp />
      </main>

      <footer className="mt-16 border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        Prices verified against official provider docs (Dec 2026).
        Committed-capacity savings assume Meterline&apos;s flat 20% discount off
        list price.
      </footer>
    </div>
  );
}
