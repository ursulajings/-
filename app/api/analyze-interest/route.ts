import { NextResponse } from "next/server";
import { INTEREST_SYSTEM_PROMPT, jsonCompletion } from "@/lib/ai";
import { fallbackAnalyzeInterest } from "@/lib/interestParser";
import type { InterestAnalysis, Platform } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { platform?: Platform; rawText?: string };
    const platform = body.platform ?? "manual";
    const rawText = body.rawText ?? "";
    const fallback = fallbackAnalyzeInterest(rawText, platform);

    const result = await jsonCompletion<InterestAnalysis>(
      [
        { role: "system", content: INTEREST_SYSTEM_PROMPT },
        {
          role: "user",
          content: JSON.stringify({
            platform,
            rawText: rawText.slice(0, 12000)
          })
        }
      ],
      fallback
    );

    return NextResponse.json({
      ...result.data,
      usedFallback: result.usedFallback,
      error: result.error
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
