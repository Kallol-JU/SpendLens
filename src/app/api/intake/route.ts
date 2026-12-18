import { NextRequest, NextResponse } from "next/server";
import { MODEL_CATALOG } from "@/lib/engine/models";
import {
  canSpendDailyBudget,
  checkRateLimit,
  MAX_INPUT_CHARS,
  recordEstimatedSpend,
} from "@/lib/llm/guards";
import { IntakeResponseSchema } from "@/lib/llm/schema";

const MODEL_IDS_LIST = MODEL_CATALOG.map((m) => `${m.provider}:${m.id}`).join(
  ", ",
);

const SYSTEM_PROMPT = `You extract structured LLM workload specifications from plain English for an API cost optimizer.
Return ONLY valid JSON matching this exact shape:
{
  "lines": [
    {
      "label": "short name (max 80 chars)",
      "currentProvider": "openai" | "anthropic" | "google" | "mistral" | "deepseek" | "groq",
      "currentModelId": "one of the valid IDs below",
      "requestsPerMonth": integer > 0,
      "avgInputTokens": integer > 0,
      "avgOutputTokens": integer > 0,
      "taskType": "chat" | "classification_extraction" | "summarisation" | "code_generation" | "rag_qa" | "agentic_multistep",
      "qualityRequirement": "must_stay_frontier" | "good_enough" | "cheapest_that_works",
      "repeatedPrefixShare": number between 0 and 1,
      "batchableShare": number between 0 and 1,
      "inferredFields": ["list every field name you had to estimate because the user did not state it"]
    }
  ],
  "assumptionsSummary": "1-2 sentences explaining your estimates"
}

Valid provider:modelId pairs: ${MODEL_IDS_LIST}.
If the user mentions generic names (e.g. "GPT-4-class", "Claude", "Gemini"), map to the closest matching ID above and include "currentModelId" in inferredFields.
Never calculate costs or give recommendations.`;

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        fallback: true,
        error: `Too many requests. Please wait ${rate.retryAfterSec}s or fill in the manual form below.`,
      },
      { status: 429 },
    );
  }

  let body: { description?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      {
        fallback: true,
        error: "Invalid request body. Use the manual form below.",
      },
      { status: 400 },
    );
  }

  const description =
    typeof body.description === "string" ? body.description.trim() : "";

  if (!description || description.length > MAX_INPUT_CHARS) {
    return NextResponse.json(
      {
        fallback: true,
        error: `Please enter between 1 and ${MAX_INPUT_CHARS} characters, or use the manual form.`,
      },
      { status: 400 },
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        fallback: true,
        error:
          "AI intake is currently turned off. Please enter your workload in the manual form below.",
      },
      { status: 503 },
    );
  }

  if (!canSpendDailyBudget()) {
    return NextResponse.json(
      {
        fallback: true,
        error:
          "Daily AI intake limit reached to stay within our $5/day safety cap. Please use the manual form below.",
      },
      { status: 429 },
    );
  }

  try {
    recordEstimatedSpend();

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);

    const modelName = process.env.GEMINI_INTAKE_MODEL || "gemini-2.5-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: description }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.1,
        },
      }),
    });

    clearTimeout(timeout);

    if (!upstream.ok) {
      return NextResponse.json(
        {
          fallback: true,
          error:
            "AI intake is temporarily unavailable. Please use the manual form below.",
        },
        { status: 502 },
      );
    }

    const data = await upstream.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof rawText !== "string") {
      throw new Error("Empty LLM response");
    }

    const parsedJson = JSON.parse(rawText);
    const validated = IntakeResponseSchema.safeParse(parsedJson);

    if (!validated.success) {
      return NextResponse.json(
        {
          fallback: true,
          error:
            "AI intake returned an unexpected format. Please enter your details in the manual form below.",
        },
        { status: 422 },
      );
    }

    return NextResponse.json({
      fallback: false,
      data: validated.data,
    });
  } catch {
    return NextResponse.json(
      {
        fallback: true,
        error:
          "AI intake timed out or could not parse your description. Please use the manual form below.",
      },
      { status: 504 },
    );
  }
}
