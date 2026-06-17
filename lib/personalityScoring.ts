import { FALLBACK_AI_PROFILE } from "@/lib/constants";
import type {
  AIPersonalityProfile,
  ChatMessage,
  CognitiveGapReport,
  InterestAnalysis,
  SelfProfile
} from "@/lib/types";

const clamp = (value: number, min = 0, max = 100) => Math.min(max, Math.max(min, value));

export function fallbackPersonalityAnalysis(
  chatMessages: ChatMessage[] = [],
  interestAnalysis?: InterestAnalysis | null
): AIPersonalityProfile {
  const userText = chatMessages
    .filter((message) => message.role === "user")
    .map((message) => message.content)
    .join(" ");
  const text = `${userText} ${interestAnalysis?.keywords.join(" ") ?? ""}`;

  const reflective = /心理|自我|反思|理解|成长|意义|关系|情绪/.test(text);
  const social = /朋友|社交|聚会|聊天|团队|分享/.test(text);
  const planful = /计划|目标|安排|效率|完成|坚持/.test(text);
  const creative = /创作|电影|音乐|摄影|写作|想象|旅行/.test(text);
  const sensitive = /焦虑|敏感|压力|难过|害怕|担心|纠结/.test(text);

  const openness = clamp(FALLBACK_AI_PROFILE.bigFivePrediction.openness + (creative ? 8 : 0));
  const conscientiousness = clamp(
    FALLBACK_AI_PROFILE.bigFivePrediction.conscientiousness + (planful ? 12 : -4)
  );
  const extraversion = clamp(FALLBACK_AI_PROFILE.bigFivePrediction.extraversion + (social ? 14 : -2));
  const agreeableness = clamp(FALLBACK_AI_PROFILE.bigFivePrediction.agreeableness + (reflective ? 5 : 0));
  const neuroticism = clamp(FALLBACK_AI_PROFILE.bigFivePrediction.neuroticism + (sensitive ? 10 : -6));

  const e = clamp(Math.round(extraversion));
  const i = 100 - e;
  const n = clamp(Math.round(openness));
  const s = 100 - n;
  const j = clamp(Math.round(conscientiousness));
  const p = 100 - j;
  const f = clamp(Math.round(agreeableness * 0.65 + neuroticism * 0.15));
  const t = 100 - f;
  const type = `${e >= i ? "E" : "I"}${s >= n ? "S" : "N"}${t >= f ? "T" : "F"}${j >= p ? "J" : "P"}`;

  return {
    summary: reflective
      ? "从当前线索看，你可能倾向于通过反思和意义感理解自己与世界。"
      : FALLBACK_AI_PROFILE.summary,
    observedTags: [
      reflective ? "高自我反思" : "开放探索",
      sensitive ? "情绪觉察强" : "表达温和",
      social ? "愿意分享" : "深度关系偏好",
      planful ? "目标意识" : "保持弹性"
    ],
    mbtiPrediction: { E: e, I: i, S: s, N: n, T: t, F: f, J: j, P: p, type },
    bigFivePrediction: {
      openness,
      conscientiousness,
      extraversion,
      agreeableness,
      neuroticism
    },
    communicationStyle: social
      ? "在安全话题中表达积极，愿意通过交流整理想法"
      : "偏向深度表达，重视情绪和意义",
    decisionStyle: planful
      ? "倾向于把感受和实际计划结合起来做决定"
      : "容易在理性分析和情绪感受之间权衡",
    socialStyle: social
      ? "在熟悉或有共同兴趣的环境中更容易打开"
      : "偏好安全、熟悉、有深度的社交环境",
    evidence: [
      chatMessages.length > 0
        ? `已参考 ${chatMessages.filter((item) => item.role === "user").length} 条用户表达。`
        : "当前聊天线索较少，使用示例人格观察作为备用。",
      interestAnalysis
        ? `兴趣关键词包含：${interestAnalysis.keywords.slice(0, 5).join("、")}。`
        : "尚未导入兴趣分析，因此兴趣证据较少。"
    ],
    confidence: clamp(0.38 + chatMessages.length * 0.035 + (interestAnalysis ? 0.16 : 0), 0.35, 0.82)
  };
}

export function fallbackCognitiveGap(
  aiProfile: AIPersonalityProfile,
  selfProfile: SelfProfile,
  interestAnalysis?: InterestAnalysis | null
): CognitiveGapReport {
  return {
    mbtiGap: `你自认为是 ${selfProfile.mbti}，AI 从当前表达中观察到的倾向接近 ${aiProfile.mbtiPrediction.type}。这不代表谁更准确，而可能说明不同情境会激活你不同的一面。`,
    bigFiveGap: {
      openness: `自评开放性为 ${selfProfile.bigFive.openness}，AI 观察为 ${aiProfile.bigFivePrediction.openness}，两者都可理解为你对新观点和自我探索的开放程度。`,
      conscientiousness: `自评尽责性为 ${selfProfile.bigFive.conscientiousness}，AI 观察为 ${aiProfile.bigFivePrediction.conscientiousness}，差异可能来自你对计划感的自我期待。`,
      extraversion: `自评外向性为 ${selfProfile.bigFive.extraversion}，AI 观察为 ${aiProfile.bigFivePrediction.extraversion}，你可能在安全环境中更愿意表达。`,
      agreeableness: `自评宜人性为 ${selfProfile.bigFive.agreeableness}，AI 观察为 ${aiProfile.bigFivePrediction.agreeableness}，反映出你对关系氛围的关注。`,
      neuroticism: `自评神经质为 ${selfProfile.bigFive.neuroticism}，AI 观察为 ${aiProfile.bigFivePrediction.neuroticism}，这只是情绪敏感度线索，不是诊断。`
    },
    tagGap: `你描述自己的关键词是 ${selfProfile.selfTags.join("、") || "暂未填写"}；AI 观察到 ${aiProfile.observedTags.join("、")}。这些词可以并存，像是你在不同表达环境中的不同侧面。`,
    interestGap: `你自填兴趣包括 ${selfProfile.selfInterests.join("、") || "暂未填写"}；行为兴趣中还出现 ${interestAnalysis?.keywords.slice(0, 5).join("、") || "较少线索"}。`,
    relationshipAdvice:
      "可以把这种差异理解为情境差异：你不是只有一种固定人格，而是在安全感、关系对象和表达主题变化时呈现不同状态。",
    exampleText:
      "你认为自己可能偏内向或慢热，但在熟悉话题中仍可能表现出明显表达欲。这说明你并非不善交流，而是更重视交流是否安全、真实、有意义。"
  };
}
