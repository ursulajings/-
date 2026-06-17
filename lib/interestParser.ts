import { FALLBACK_INTEREST_ANALYSIS } from "@/lib/constants";
import type { InterestAnalysis, Platform } from "@/lib/types";

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  心理学: ["心理", "人格", "mbti", "情绪", "关系", "疗愈", "自我", "成长", "亲密"],
  电影: ["电影", "影评", "导演", "剧", "纪录片", "影院", "演员", "镜头"],
  旅行: ["旅行", "城市", "攻略", "露营", "徒步", "海边", "山", "酒店", "民宿"],
  美食: ["美食", "咖啡", "甜品", "餐厅", "食谱", "烘焙", "料理", "火锅"],
  学习成长: ["学习", "读书", "效率", "职业", "课程", "笔记", "写作", "英语", "AI"],
  音乐: ["音乐", "歌单", "演唱会", "专辑", "钢琴", "吉他", "live"],
  运动: ["运动", "健身", "跑步", "瑜伽", "篮球", "羽毛球", "训练"],
  游戏: ["游戏", "switch", "steam", "电竞", "剧情", "通关"],
  摄影: ["摄影", "相机", "胶片", "构图", "调色", "拍照"]
};

function normalizeText(rawText: string) {
  return rawText
    .replace(/[{}[\]"',，。！？、:：;；()（）\n\r\t]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function keywordFrequency(text: string) {
  const normalized = normalizeText(text).toLowerCase();
  const scores = new Map<string, number>();

  Object.entries(CATEGORY_KEYWORDS).forEach(([category, words]) => {
    words.forEach((word) => {
      const regex = new RegExp(word.toLowerCase(), "g");
      const matches = normalized.match(regex)?.length ?? 0;
      if (matches > 0) {
        scores.set(category, (scores.get(category) ?? 0) + matches);
        scores.set(word, (scores.get(word) ?? 0) + matches);
      }
    });
  });

  return scores;
}

export function fallbackAnalyzeInterest(
  rawText: string,
  platform: Platform = "manual"
): InterestAnalysis {
  if (!rawText.trim()) return FALLBACK_INTEREST_ANALYSIS;

  const scores = keywordFrequency(rawText);
  const categoryScores = Object.keys(CATEGORY_KEYWORDS)
    .map((name) => ({ name, value: scores.get(name) ?? 0 }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const total = categoryScores.reduce((sum, item) => sum + item.value, 0) || 1;
  const interestCategories =
    categoryScores.length > 0
      ? categoryScores.map((item) => ({
          name: item.name,
          value: Math.max(8, Math.round((item.value / total) * 100))
        }))
      : FALLBACK_INTEREST_ANALYSIS.interestCategories;

  const keywords = Array.from(scores.entries())
    .filter(([key]) => !Object.keys(CATEGORY_KEYWORDS).includes(key))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([key]) => key);

  const lines = rawText
    .split(/\n|。|；|;/)
    .map((line) => line.trim())
    .filter(Boolean);

  return {
    interestCategories,
    keywords: keywords.length > 0 ? keywords : FALLBACK_INTEREST_ANALYSIS.keywords,
    highFrequencyTopics:
      lines.length > 0
        ? lines.slice(0, 6).map((line) => line.slice(0, 24))
        : FALLBACK_INTEREST_ANALYSIS.highFrequencyTopics,
    interestStability: Math.min(92, Math.max(45, 50 + keywords.length * 4 + categoryScores.length * 3)),
    implicitInterests: [
      `从 ${platform === "manual" ? "手动文本" : platform} 内容看，你可能持续关注 ${interestCategories
        .slice(0, 3)
        .map((item) => item.name)
        .join("、")}。`,
      "这些推测只反映当前导入文本中的主题倾向，不代表完整人格或隐私结论。"
    ]
  };
}
