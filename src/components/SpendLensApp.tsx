"use client";

import { useState } from "react";
import { calculateCostReport } from "@/lib/engine/calculator";
import { MODEL_CATALOG } from "@/lib/engine/models";
import { CostReport, WorkloadLine } from "@/lib/engine/types";
import { WorkloadForm } from "./WorkloadForm";
import { ResultsView } from "./ResultsView";

export function SpendLensApp() {
  const [report, setReport] = useState<CostReport | null>(null);

  function handleCalculate(lines: WorkloadLine[]) {
    const computed = calculateCostReport(lines, MODEL_CATALOG);
    setReport(computed);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return report ? (
    <ResultsView report={report} onEdit={() => setReport(null)} />
  ) : (
    <WorkloadForm onCalculate={handleCalculate} />
  );
}
