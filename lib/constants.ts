import type { AIPersonalityProfile, InterestAnalysis, SelfProfile } from "@/lib/types";

export const MBTI_TYPES = [
  "不确定",
  "INTJ",
  "INTP",
  "ENTJ",
  "ENTP",
  "INFJ",
  "INFP",
  "ENFJ",
  "ENFP",
  "ISTJ",
  "ISFJ",
  "ESTJ",
  "ESFJ",
  "ISTP",
  "ISFP",
  "ESTP",
  "ESFP"
] as const;

export const BIG_FIVE_LABELS = {
  openness: "开放性 Openness",
  conscientiousness: "尽责性 Conscientiousness",
  extraversion: "外向性 Extraversion",
  agreeableness: "宜人性 Agreeableness",
  neuroticism: "神经质 Neuroticism"
} as const;

export const STORAGE_KEYS = {
  chatMessages: "mirror_me_chat_messages",
  interestAnalysis: "mirror_me_interest_analysis",
  selfProfile: "mirror_me_self_profile",
  aiProfile: "mirror_me_ai_profile",
  cognitiveGap: "mirror_me_cognitive_gap",
  mirrorCard: "mirror_me_card",
  matchResult: "mirror_me_match_result"
} as const;

export const DEFAULT_SELF_PROFILE: SelfProfile = {
  mbti: "不确定",
  bigFive: {
    openness: 70,
    conscientiousness: 55,
    extraversion: 45,
    agreeableness: 68,
    neuroticism: 50
  },
  selfTags: ["敏感", "慢热", "有同理心"],
  selfInterests: ["心理学", "电影", "旅行"],
  bio: "喜欢观察人，也喜欢理解自己。"
};

export const FALLBACK_INTEREST_ANALYSIS: InterestAnalysis = {
  interestCategories: [
    { name: "心理学", value: 28 },
    { name: "电影", value: 20 },
    { name: "旅行", value: 18 },
    { name: "美食", value: 14 },
    { name: "学习成长", value: 20 }
  ],
  keywords: ["心理学", "情绪成长", "电影", "旅行", "校园生活"],
  highFrequencyTopics: ["自我成长", "情绪管理", "影视分析", "旅行记录"],
  interestStability: 76,
  implicitInterests: ["对亲密关系和自我理解有持续关注", "可能偏好有故事性和情绪深度的内容"]
};

export const FALLBACK_AI_PROFILE: AIPersonalityProfile = {
  summary: "从当前线索看，你可能是一个重视意义、情绪体验和深度关系的人。",
  observedTags: ["高自我反思", "情绪敏感", "深度关系偏好"],
  mbtiPrediction: {
    E: 42,
    I: 58,
    S: 35,
    N: 65,
    T: 48,
    F: 52,
    J: 46,
    P: 54,
    type: "INFP"
  },
  bigFivePrediction: {
    openness: 82,
    conscientiousness: 56,
    extraversion: 44,
    agreeableness: 73,
    neuroticism: 61
  },
  communicationStyle: "偏向深度表达，重视情绪和意义",
  decisionStyle: "容易在理性分析和情绪感受之间权衡",
  socialStyle: "偏好安全、熟悉、有深度的社交环境",
  evidence: ["用户表达中出现自我反思和情绪体验线索", "兴趣内容显示对成长、关系和故事性主题的关注"],
  confidence: 0.58
};

export const DISCLAIMER =
  "Mirror ME 不是医学诊断工具，不提供心理疾病诊断。分析结果仅基于文本、兴趣行为和自我填写信息，用于自我探索。";
