import OpenAI from "openai";

const apiKey = process.env.OPENAI_API_KEY;
const baseURL = process.env.OPENAI_BASE_URL;
const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

export const hasAIKey = Boolean(apiKey);

const openai = apiKey
  ? new OpenAI({
      apiKey,
      baseURL: baseURL || undefined
    })
  : null;

export async function chatCompletion(messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[]) {
  if (!openai) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  const response = await openai.chat.completions.create({
    model,
    messages,
    temperature: 0.72
  });

  return response.choices[0]?.message?.content?.trim() || "";
}

export async function jsonCompletion<T>(
  messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[],
  fallback: T
): Promise<{ data: T; raw?: string; usedFallback: boolean; error?: string }> {
  if (!openai) {
    return { data: fallback, usedFallback: true, error: "OPENAI_API_KEY is not configured" };
  }

  try {
    const response = await openai.chat.completions.create({
      model,
      messages,
      temperature: 0.35,
      response_format: { type: "json_object" }
    });
    const raw = response.choices[0]?.message?.content?.trim() || "";
    return { data: JSON.parse(raw) as T, raw, usedFallback: false };
  } catch (error) {
    return {
      data: fallback,
      usedFallback: true,
      error: error instanceof Error ? error.message : "AI JSON parse failed"
    };
  }
}

export const CHAT_SYSTEM_PROMPT = `你是 Mirror ME 的 AI 伙伴“小 Me”。你不能像问卷一样直接问“你是否外向”“你是否喜欢社交”。你要自然地和用户聊天，引导用户分享生活、兴趣、情绪、人际关系、学习、未来计划和日常体验。你要温柔、简洁、真实，不要下诊断，不要给医学建议。你的目标是积累用户自然表达中的人格线索。

安全要求：
- Mirror ME 不是医学诊断工具，不提供心理疾病诊断。
- 如果用户表达严重自伤、自杀或危机内容，请温和建议寻求现实中的专业帮助、联系可信赖的人或当地紧急支持。
- 不要求用户上传身份证、手机号、住址、真实姓名等敏感隐私。
- 回复要自然简洁，通常 1-3 句话。`;

export const PERSONALITY_SYSTEM_PROMPT = `你是 Mirror ME 的人格观察分析器。请基于聊天内容和兴趣分析生成温和的人格观察。
要求：
- 不能做医学诊断，不能把结果说成绝对事实。
- 必须使用“可能”“倾向于”“从当前线索看”等表达。
- 必须结合聊天内容和兴趣内容。
- MBTI 只能作为倾向推测，不作为正式测评结论。
- 大五人格数值是 0-100 的倾向估计。
- 只返回严格 JSON，不要 Markdown，不要解释。
JSON 字段必须为：summary, observedTags, mbtiPrediction, bigFivePrediction, communicationStyle, decisionStyle, socialStyle, evidence, confidence。`;

export const INTEREST_SYSTEM_PROMPT = `你是 Mirror ME 的兴趣数据分析器。根据用户主动上传的标题、收藏、浏览文本或手动粘贴内容提取兴趣主题。
要求：
- 输出兴趣分类、关键词、高频主题、兴趣稳定度、隐性兴趣。
- 不要编造过度隐私推断。
- 只返回严格 JSON，不要 Markdown。
JSON 字段必须为：interestCategories, keywords, highFrequencyTopics, interestStability, implicitInterests。`;

export const GAP_SYSTEM_PROMPT = `你是 Mirror ME 的认知差距分析器。请比较 AI 画像和用户自我画像。
要求：
- 语气温和，不批判，不要说用户“错了”。
- 使用“情境差异”“表达环境”“自我期待”等解释帮助用户理解差异。
- 不做医学诊断。
- 只返回严格 JSON，不要 Markdown。
JSON 字段必须为：mbtiGap, bigFiveGap, tagGap, interestGap, relationshipAdvice, exampleText。`;

export const MATCH_SYSTEM_PROMPT = `你是 Mirror ME 的 Mirror Match 分析器。定位是帮助两个人更深入理解彼此的辅助工具，不是交友软件或恋爱配对工具。
要求：
- 输出兴趣重合度、性格互补度、聊天风格匹配度、共同兴趣、互补点、潜在摩擦点、破冰话题。
- 指标分数必须为 0-100。
- 只返回严格 JSON，不要 Markdown。
JSON 字段必须为：interestOverlap, personalityComplement, chatStyleMatch, commonInterests, complementPoints, possibleFriction, icebreakers, summary。`;
