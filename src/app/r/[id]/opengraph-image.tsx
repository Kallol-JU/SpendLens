import { ImageResponse } from "next/og";
import { getPublicReportById } from "@/lib/db/reports";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function formatUsd(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const saved = await getPublicReportById(id);

  const annualSavings = saved ? formatUsd(saved.report.annualSavings) : "$0";
  const currentMonthly = saved
    ? formatUsd(saved.report.currentMonthlySpend)
    : "$0";
  const optimizedMonthly = saved
    ? formatUsd(saved.report.optimizedMonthlySpend)
    : "$0";
  const savingsPct =
    saved && saved.report.currentMonthlySpend > 0
      ? Math.round(
          (saved.report.monthlySavings / saved.report.currentMonthlySpend) *
            100,
        )
      : 0;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#0f172a",
        color: "#f8fafc",
        padding: "64px",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <div
          style={{
            width: "48px",
            height: "48px",
            borderRadius: "12px",
            background: "#10b981",
            color: "#022c22",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "28px",
            fontWeight: 800,
          }}
        >
          S
        </div>
        <div style={{ fontSize: "30px", fontWeight: 700 }}>
          SpendLens <span style={{ color: "#94a3b8" }}>by Meterline</span>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div
          style={{
            fontSize: "24px",
            color: "#34d399",
            textTransform: "uppercase",
            letterSpacing: "2px",
            fontWeight: 600,
          }}
        >
          Potential Annual LLM Savings
        </div>
        <div style={{ fontSize: "104px", fontWeight: 800, lineHeight: 1 }}>
          {annualSavings} / yr
        </div>
        <div style={{ fontSize: "30px", color: "#cbd5e1", marginTop: "8px" }}>
          {currentMonthly}/mo → {optimizedMonthly}/mo ({savingsPct}% lower)
        </div>
      </div>

      <div style={{ fontSize: "22px", color: "#94a3b8" }}>
        Deterministic model, routing, caching &amp; batch audit · Email stripped
      </div>
    </div>,
    { ...size },
  );
}
