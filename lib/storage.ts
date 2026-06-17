"use client";

import { createClient } from "@supabase/supabase-js";
import { STORAGE_KEYS } from "@/lib/constants";
import type {
  AIPersonalityProfile,
  ChatMessage,
  CognitiveGapReport,
  InterestAnalysis,
  MatchResult,
  MirrorCardProfile,
  SelfProfile
} from "@/lib/types";

type StoredValue =
  | ChatMessage[]
  | InterestAnalysis
  | SelfProfile
  | AIPersonalityProfile
  | CognitiveGapReport
  | MirrorCardProfile
  | MatchResult
  | null;

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export function getLocalValue<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function setLocalValue<T extends StoredValue>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function removeLocalValue(key: string) {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(key);
}

export function clearMirrorLocalData() {
  if (typeof window === "undefined") return;
  Object.values(STORAGE_KEYS).forEach((key) => window.localStorage.removeItem(key));
}

export function buildMirrorCard(): MirrorCardProfile {
  const aiProfile = getLocalValue<AIPersonalityProfile | null>(STORAGE_KEYS.aiProfile, null);
  const selfProfile = getLocalValue<SelfProfile | null>(STORAGE_KEYS.selfProfile, null);
  const interestAnalysis = getLocalValue<InterestAnalysis | null>(
    STORAGE_KEYS.interestAnalysis,
    null
  );

  return {
    aiProfile,
    selfProfile,
    interestAnalysis,
    generatedAt: new Date().toISOString()
  };
}

export async function saveOptionalSupabaseRecord(
  userId: string,
  kind: string,
  payload: StoredValue
) {
  if (!supabase) return { skipped: true };

  const { error } = await supabase.from("mirror_profiles").upsert(
    {
      user_id: userId,
      kind,
      payload,
      updated_at: new Date().toISOString()
    },
    { onConflict: "user_id,kind" }
  );

  if (error) {
    return { skipped: false, error: error.message };
  }
  return { skipped: false };
}
