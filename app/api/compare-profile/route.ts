import { NextResponse } from "next/server";
import { GAP_SYSTEM_PROMPT, jsonCompletion } from "@/lib/ai";
import { FALLBACK_AI_PROFILE, DEFAULT_SELF_PROFILE } from "@/lib/constants";
import { fallbackCognitiveGap } from "@/lib/personalityScoring";
import type {
  AIPersonalityProfile,
  CognitiveGapReport,
  InterestAnalysis,
  SelfProfile
} from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      aiProfile?: AIPersonalityProfile | null;
      selfProfile?: SelfProfile | null;
      interestAnalysis?: InterestAnalysis | null;
    };
    const aiProfile = body.aiProfile ?? FALLBACK_AI_PROFILE;
    const selfProfile = body.selfProfile ?? DEFAULT_SELF_PROFILE;
    const interestAnalysis = body.interestAnalysis ?? null;
    const fallback = fallbackCognitiveGap(aiProfile, selfProfile, interestAnalysis);

    const result = await jsonCompletion<CognitiveGapReport>(
      [
        { role: "system", content: GAP_SYSTEM_PROMPT },
        {
          role: "user",
          content: JSON.stringify({
            aiProfile,
            selfProfile,
            interestAnalysis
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
