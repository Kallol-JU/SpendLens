import { SpendLensApp } from "@/components/SpendLensApp";
import { ShieldCheck, Zap, Layers } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Sticky glass navbar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 text-sm font-black text-slate-950 shadow-lg shadow-emerald-500/20">
              S
            </span>
            <span className="text-base font-bold tracking-tight text-white">
              SpendLens
            </span>
            <span className="hidden rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-slate-300 sm:inline-block">
              by Meterline
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs font-medium text-slate-400">
            <span className="hidden items-center gap-1.5 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />6
              providers · 19 models
            </span>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
              Free · No login
            </span>
          </div>
        </div>
      </header>

      {/* Dark tech hero band */}
      <section className="relative overflow-hidden bg-slate-950 pb-24 pt-14 text-white sm:pt-20">
        {/* Subtle emerald radial glow + grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.18),transparent_60%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:36px_36px]"
        />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              Deterministic LLM Cost Audit · Verified Dec 2026 pricing
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Stop overpaying for{" "}
              <span className="bg-gradient-to-r from-emerald-300 via-teal-300 to-sky-300 bg-clip-text text-transparent">
                LLM API tokens
              </span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Speak, type, or pick a preset. Instantly see which cheaper models,
              smart routing splits, prompt caching, and batch discounts cut your
              bill without hurting quality.
            </p>

            <div className="mt-6 flex flex-wrap gap-5 text-xs font-medium text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck
                  className="h-4 w-4 text-emerald-400"
                  aria-hidden="true"
                />
                No double-counting math
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-teal-400" aria-hidden="true" />
                AI only for intake, never for pricing
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main app card overlapping the hero */}
      <main className="relative z-10 mx-auto -mt-14 max-w-5xl px-4 pb-16 sm:px-6">
        <SpendLensApp />
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        Prices verified against official provider docs (Dec 2026).
        Committed-capacity savings assume Meterline&apos;s flat 20% discount off
        list price.
      </footer>
    </div>
  );
}
