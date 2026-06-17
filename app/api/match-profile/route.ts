import { NextResponse } from "next/server";
import { MATCH_SYSTEM_PROMPT, jsonCompletion } from "@/lib/ai";
import { calculateMatch } from "@/lib/matchAlgorithm";
import type { MatchProfile, MatchResult } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      profileA?: MatchProfile;
      profileB?: MatchProfile;
    };

    if (!body.profileA || !body.profileB) {
      return NextResponse.json({ error: "profileA and profileB are required" }, { status: 400 });
    }

    const fallback = calculateMatch(body.profileA, body.profileB);
    const result = await jsonCompletion<MatchResult>(
      [
        { role: "system", content: MATCH_SYSTEM_PROMPT },
        {
          role: "user",
          content: JSON.stringify({
            profileA: body.profileA,
            profileB: body.profileB,
            localAlgorithmResult: fallback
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
