import { NextResponse } from "next/server";
import { PERSONALITY_SYSTEM_PROMPT, jsonCompletion } from "@/lib/ai";
import { fallbackPersonalityAnalysis } from "@/lib/personalityScoring";
import type { AIPersonalityProfile, ChatMessage, InterestAnalysis } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      chatMessages?: ChatMessage[];
      interestAnalysis?: InterestAnalysis | null;
    };
    const chatMessages = body.chatMessages ?? [];
    const interestAnalysis = body.interestAnalysis ?? null;
    const fallback = fallbackPersonalityAnalysis(chatMessages, interestAnalysis);

    const result = await jsonCompletion<AIPersonalityProfile>(
      [
        { role: "system", content: PERSONALITY_SYSTEM_PROMPT },
        {
          role: "user",
          content: JSON.stringify({
            chatMessages: chatMessages.slice(-30),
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
