import { createClient } from "@supabase/supabase-js";
import { CostReport } from "@/lib/engine/types";

export interface SavedPublicReport {
  id: string;
  createdAt: string;
  report: CostReport;
}

function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return null;
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function saveReportToDb(params: {
  id: string;
  email: string;
  companyName?: string;
  role?: string;
  monthlySpendBand?: string;
  wantsPriceAlerts: boolean;
  report: CostReport;
}) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    throw new Error(
      "Database not configured (missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY).",
    );
  }

  const { error } = await supabase.from("reports").insert({
    id: params.id,
    email: params.email,
    company_name: params.companyName || null,
    role: params.role || null,
    monthly_spend_band: params.monthlySpendBand || null,
    wants_price_alerts: params.wantsPriceAlerts,
    current_monthly_spend: params.report.currentMonthlySpend,
    optimized_monthly_spend: params.report.optimizedMonthlySpend,
    monthly_savings: params.report.monthlySavings,
    annual_savings: params.report.annualSavings,
    report_json: params.report,
  });

  if (error) {
    throw new Error(error.message);
  }
}

/**
 * Fetches a report for public viewing.
 * Explicitly selects only non-PII columns (email and company_name are never returned).
 */
export async function getPublicReportById(
  id: string,
): Promise<SavedPublicReport | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("reports")
    .select("id, created_at, report_json")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;

  return {
    id: data.id as string,
    createdAt: data.created_at as string,
    report: data.report_json as CostReport,
  };
}
