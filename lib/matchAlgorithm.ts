import type { MatchProfile, MatchResult } from "@/lib/types";

const clamp = (value: number, min = 0, max = 100) => Math.min(max, Math.max(min, value));

function unique(values: string[]) {
  return Array.from(
    new Set(values.map((value) => value.trim()).filter((value) => value.length > 0))
  );
}

function getInterestKeywords(profile: MatchProfile) {
  return unique([
    ...(profile.selfProfile?.selfInterests ?? []),
    ...(profile.interestAnalysis?.keywords ?? []),
    ...(profile.interestAnalysis?.interestCategories.map((item) => item.name) ?? [])
  ]);
}

function getTags(profile: MatchProfile) {
  return unique([
    ...(profile.selfProfile?.selfTags ?? []),
    ...(profile.aiProfile?.observedTags ?? []),
    profile.aiProfile?.communicationStyle ?? "",
    profile.aiProfile?.socialStyle ?? ""
  ]);
}

function jaccard(a: string[], b: string[]) {
  const setA = new Set(a);
  const setB = new Set(b);
  const intersection = Array.from(setA).filter((item) => setB.has(item)).length;
  const union = new Set([...a, ...b]).size || 1;
  return intersection / union;
}

function bigFiveSimilarity(profileA: MatchProfile, profileB: MatchProfile) {
  const a = profileA.aiProfile?.bigFivePrediction ?? profileA.selfProfile?.bigFive;
  const b = profileB.aiProfile?.bigFivePrediction ?? profileB.selfProfile?.bigFive;
  if (!a || !b) return 55;

  const keys = Object.keys(a) as Array<keyof typeof a>;
  const diff = keys.reduce((sum, key) => sum + Math.abs(a[key] - b[key]), 0) / keys.length;
  const base = 100 - diff;
  const complementBonus =
    Math.abs(a.extraversion - b.extraversion) >= 18 && Math.abs(a.extraversion - b.extraversion) <= 38
      ? 8
      : 0;
  return clamp(Math.round(base + complementBonus));
}

export function calculateMatch(profileA: MatchProfile, profileB: MatchProfile): MatchResult {
  const interestsA = getInterestKeywords(profileA);
  const interestsB = getInterestKeywords(profileB);
  const tagsA = getTags(profileA);
  const tagsB = getTags(profileB);
  const commonInterests = interestsA.filter((item) => interestsB.includes(item)).slice(0, 8);

  const interestOverlap = clamp(Math.round(jaccard(interestsA, interestsB) * 100 + commonInterests.length * 8));
  const personalityComplement = bigFiveSimilarity(profileA, profileB);
  const chatStyleMatch = clamp(Math.round(jaccard(tagsA, tagsB) * 70 + 25 + commonInterests.length * 3));

  const aExtra =
    profileA.aiProfile?.bigFivePrediction.extraversion ?? profileA.selfProfile?.bigFive.extraversion ?? 50;
  const bExtra =
    profileB.aiProfile?.bigFivePrediction.extraversion ?? profileB.selfProfile?.bigFive.extraversion ?? 50;
  const aOpen =
    profileA.aiProfile?.bigFivePrediction.openness ?? profileA.selfProfile?.bigFive.openness ?? 60;
  const bOpen =
    profileB.aiProfile?.bigFivePrediction.openness ?? profileB.selfProfile?.bigFive.openness ?? 60;

  const complementPoints = [
    aExtra > bExtra + 12
      ? "你更偏表达，对方更偏倾听，适合形成自然的对话节奏"
      : "你们在表达节奏上相对接近，适合通过稳定回应建立安全感",
    bOpen > aOpen + 12
      ? "对方可能带来更多新观点和探索感，你可以补充更细腻的情绪视角"
      : "你们都适合从熟悉主题慢慢深入，让关系在安全节奏中展开"
  ];

  const possibleFriction = [
    Math.abs(aExtra - bExtra) > 28
      ? "如果对方回复较慢，你可能会误解为冷淡，可以提前理解彼此的表达节奏"
      : "你们对细节和节奏的期待可能不同，适合把偏好说得更清楚",
    "匹配结果适合作为理解彼此的提示，而不是关系结论"
  ];

  const seedTopics = commonInterests.length > 0 ? commonInterests : unique([...interestsA, ...interestsB]).slice(0, 5);
  const topicTemplates = [
    (topic: string) => `最近一次让你对「${topic}」产生共鸣的经历`,
    (topic: string) => `你理想中和「${topic}」有关的一天会是什么样`,
    (topic: string) => `你是从什么时候开始关注「${topic}」的`,
    (topic: string) => `如果推荐一个「${topic}」内容，你会推荐什么`
  ];
  const icebreakers = seedTopics
    .slice(0, 6)
    .map((topic, index) => topicTemplates[index % topicTemplates.length](topic));

  return {
    interestOverlap,
    personalityComplement,
    chatStyleMatch,
    commonInterests,
    complementPoints,
    possibleFriction,
    icebreakers:
      icebreakers.length > 0
        ? icebreakers
        : [
            "最近看过的一部让你有共鸣的电影",
            "理想中的旅行方式",
            "你怎么看 MBTI 和人格测试",
            "最近一次让你感到成长的经历"
          ],
    summary: `你们的兴趣重合度约为 ${interestOverlap} 分，适合从 ${
      commonInterests.slice(0, 3).join("、") || "共同生活体验"
    } 等轻松但有深度的话题开始，让理解在安全和自然的节奏中展开。`
  };
}
