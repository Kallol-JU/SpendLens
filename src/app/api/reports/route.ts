import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { saveReportToDb } from "@/lib/db/reports";
import { checkRateLimit } from "@/lib/llm/guards";
import { CostReport } from "@/lib/engine/types";

const SaveReportSchema = z.object({
  email: z.string().email().max(200),
  companyName: z.string().max(120).optional(),
  role: z.string().max(100).optional(),
  monthlySpendBand: z
    .enum(["under_500", "500_to_2k", "2k_to_10k", "10k_to_50k", "over_50k"])
    .optional(),
  wantsPriceAlerts: z.boolean().default(false),
  report: z.custom<CostReport>(
    (val) =>
      typeof val === "object" &&
      val !== null &&
      "currentMonthlySpend" in val &&
      "monthlySavings" in val &&
      "lines" in val,
  ),
});

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  const rate = checkRateLimit(`lead:${ip}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rate.retryAfterSec}s.` },
      { status: 429 },
    );
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = SaveReportSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  const id = crypto.randomBytes(6).toString("base64url");
  const {
    email,
    companyName,
    role,
    monthlySpendBand,
    wantsPriceAlerts,
    report,
  } = parsed.data;

  try {
    await saveReportToDb({
      id,
      email,
      companyName,
      role,
      monthlySpendBand,
      wantsPriceAlerts,
      report,
    });
  } catch (err) {
    console.error("saveReportToDb failed:", err);
    return NextResponse.json(
      { error: "Could not save report right now. Please try again." },
      { status: 500 },
    );
  }

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/$/, "");
  const shareUrl = `${siteUrl}/r/${id}`;

  let emailSent = false;
  if (process.env.RESEND_API_KEY) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails.send({
        from:
          process.env.RESEND_FROM_EMAIL || "SpendLens <onboarding@resend.dev>",
        to: email,
        subject: `Your SpendLens LLM Cost Report ($${Math.round(report.annualSavings).toLocaleString()}/yr potential savings)`,
        html: `
          <div style="font-family: sans-serif; color: #0f172a; line-height: 1.5;">
            <h2>Your SpendLens report is ready</h2>
            <p>Current monthly spend: <strong>$${report.currentMonthlySpend.toFixed(0)}</strong></p>
            <p>Optimised monthly spend: <strong>$${report.optimizedMonthlySpend.toFixed(0)}</strong></p>
            <p>Potential annual savings: <strong>$${report.annualSavings.toFixed(0)}</strong></p>
            <p style="margin-top: 20px;">
              <a href="${shareUrl}" style="background:#059669;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;">
                View &amp; share your report
              </a>
            </p>
            <p style="font-size:12px;color:#64748b;margin-top:20px;">
              Your email and company name are stripped from the public link.
            </p>
          </div>
        `,
      });
      emailSent = true;
    } catch (err) {
      console.error("Resend email failed:", err);
    }
  }

  return NextResponse.json({ id, shareUrl, emailSent }, { status: 201 });
}
