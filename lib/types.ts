export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
};

export type InterestCategory = {
  name: string;
  value: number;
};

export type InterestAnalysis = {
  interestCategories: InterestCategory[];
  keywords: string[];
  highFrequencyTopics: string[];
  interestStability: number;
  implicitInterests: string[];
};

export type BigFive = {
  openness: number;
  conscientiousness: number;
  extraversion: number;
  agreeableness: number;
  neuroticism: number;
};

export type MBTIPrediction = {
  E: number;
  I: number;
  S: number;
  N: number;
  T: number;
  F: number;
  J: number;
  P: number;
  type: string;
};

export type AIPersonalityProfile = {
  summary: string;
  observedTags: string[];
  mbtiPrediction: MBTIPrediction;
  bigFivePrediction: BigFive;
  communicationStyle: string;
  decisionStyle: string;
  socialStyle: string;
  evidence: string[];
  confidence: number;
};

export type SelfProfile = {
  mbti: string;
  bigFive: BigFive;
  selfTags: string[];
  selfInterests: string[];
  bio: string;
};

export type CognitiveGapReport = {
  mbtiGap: string;
  bigFiveGap: Record<string, string>;
  tagGap: string;
  interestGap: string;
  relationshipAdvice: string;
  exampleText: string;
};

export type MirrorCardProfile = {
  aiProfile: AIPersonalityProfile | null;
  selfProfile: SelfProfile | null;
  interestAnalysis: InterestAnalysis | null;
  generatedAt: string;
};

export type MatchProfile = MirrorCardProfile & {
  name?: string;
};

export type MatchResult = {
  interestOverlap: number;
  personalityComplement: number;
  chatStyleMatch: number;
  commonInterests: string[];
  complementPoints: string[];
  possibleFriction: string[];
  icebreakers: string[];
  summary: string;
};

export type Platform = "xiaohongshu" | "douyin" | "bilibili" | "manual";
