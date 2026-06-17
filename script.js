const state = {
  chatTexts: [],
  self: {
    name: "未命名的探索者",
    mbti: "INFP",
    interests: "喜欢安静地探索新鲜事物，重视审美、真实关系和持续成长。"
  },
  traits: {
    openness: 72,
    conscientiousness: 48,
    extraversion: 58,
    agreeableness: 66,
    neuroticism: 42
  },
  interests: {
    审美影像: 82,
    知识探索: 74,
    生活方式: 68,
    情绪关系: 56,
    运动户外: 30,
    科技游戏: 26
  },
  tags: ["高开放性", "审美敏感", "轻社交", "意义驱动"],
  implicitMbti: "INFP-like"
};

const traitMeta = [
  ["openness", "开放性", "对新体验、想象力、审美和抽象概念的偏好"],
  ["conscientiousness", "尽责性", "计划性、自律、稳定推进目标的倾向"],
  ["extraversion", "外向性", "从社交表达、行动和外部刺激中获得能量的程度"],
  ["agreeableness", "宜人性", "共情、合作、照顾他人感受的倾向"],
  ["neuroticism", "情绪敏感度", "对不确定性、压力和内在波动的敏感度"]
];

const interestLexicon = {
  审美影像: ["摄影", "胶片", "电影", "vlog", "穿搭", "设计", "展览", "音乐", "审美", "手账", "插画", "艺术", "复古", "排版"],
  知识探索: ["心理", "科普", "学习", "纪录片", "播客", "历史", "哲学", "阅读", "知识", "方法", "成长", "mbti"],
  生活方式: ["咖啡", "探店", "旅行", "城市", "散步", "漫游", "美食", "家居", "猫", "宠物", "日常", "露营"],
  情绪关系: ["关系", "情绪", "恋爱", "朋友", "治愈", "内耗", "焦虑", "孤独", "表达", "真实"],
  运动户外: ["健身", "跑步", "骑行", "徒步", "滑雪", "瑜伽", "球", "运动", "户外", "登山"],
  科技游戏: ["游戏", "数码", "ai", "编程", "科技", "手机", "电脑", "模型", "赛博", "硬件"]
};

const chatSignals = [
  {
    trait: "openness",
    amount: 9,
    tag: "想象力活跃",
    words: ["想", "灵感", "创意", "旅行", "摄影", "电影", "音乐", "探索", "新鲜", "可能", "世界", "意义", "好奇"]
  },
  {
    trait: "conscientiousness",
    amount: 8,
    tag: "目标管理",
    words: ["计划", "坚持", "完成", "效率", "学习", "目标", "复盘", "安排", "自律", "稳定", "方法"]
  },
  {
    trait: "extraversion",
    amount: 8,
    tag: "表达欲",
    words: ["朋友", "聚会", "分享", "热闹", "聊天", "认识", "一起", "舞台", "社交", "活动"]
  },
  {
    trait: "agreeableness",
    amount: 8,
    tag: "共情倾向",
    words: ["理解", "感受", "照顾", "关系", "真诚", "温柔", "支持", "陪伴", "共情", "倾听"]
  },
  {
    trait: "neuroticism",
    amount: 7,
    tag: "情绪敏感",
    words: ["焦虑", "担心", "压力", "害怕", "内耗", "失眠", "纠结", "敏感", "不确定", "崩溃", "孤独"]
  }
];

const mbtiPairs = {
  ie: ["I", "E"],
  ns: ["N", "S"],
  tf: ["T", "F"],
  jp: ["J", "P"]
};

const elements = {
  chatWindow: document.querySelector("#chatWindow"),
  chatForm: document.querySelector("#chatForm"),
  chatInput: document.querySelector("#chatInput"),
  traitBars: document.querySelector("#traitBars"),
  implicitTags: document.querySelector("#implicitTags"),
  aiSummaryTitle: document.querySelector("#aiSummaryTitle"),
  aiSummary: document.querySelector("#aiSummary"),
  sourceForm: document.querySelector("#sourceForm"),
  historyInput: document.querySelector("#historyInput"),
  interestList: document.querySelector("#interestList"),
  sourceSummary: document.querySelector("#sourceSummary"),
  selfForm: document.querySelector("#selfForm"),
  nameInput: document.querySelector("#nameInput"),
  mbtiInput: document.querySelector("#mbtiInput"),
  selfInterestInput: document.querySelector("#selfInterestInput"),
  flipCard: document.querySelector("#flipCard"),
  profileCard: document.querySelector("#profileCard"),
  matchForm: document.querySelector("#matchForm"),
  friendInput: document.querySelector("#friendInput"),
  matchScore: document.querySelector("#matchScore"),
  matchTitle: document.querySelector("#matchTitle"),
  matchText: document.querySelector("#matchText"),
  matchTags: document.querySelector("#matchTags")
};

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function normalizeText(text) {
  return text.toLowerCase().replace(/[，。！？、；：,.!?;:]/g, " ");
}

function tokenize(text) {
  return normalizeText(text)
    .split(/\s+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function countMatches(text, words) {
  const source = normalizeText(text);
  return words.reduce((count, word) => count + (source.includes(word.toLowerCase()) ? 1 : 0), 0);
}

function unique(items) {
  return [...new Set(items.filter(Boolean))];
}

function makeTag(text, parent) {
  const tag = document.createElement("span");
  tag.textContent = text;
  parent.appendChild(tag);
}

function addMessage(role, text) {
  const message = document.createElement("div");
  message.className = `message ${role}`;

  const speaker = document.createElement("span");
  speaker.textContent = role === "user" ? "你" : "AI";

  const paragraph = document.createElement("p");
  paragraph.textContent = text;

  message.append(speaker, paragraph);
  elements.chatWindow.appendChild(message);
  elements.chatWindow.scrollTop = elements.chatWindow.scrollHeight;
}

function updateTraitBars() {
  elements.traitBars.innerHTML = "";
  traitMeta.forEach(([key, label, description]) => {
    const row = document.createElement("div");
    row.className = "trait-row";
    row.title = description;

    const labelRow = document.createElement("div");
    labelRow.className = "row-label";
    labelRow.innerHTML = `<span>${label}</span><strong>${Math.round(state.traits[key])}</strong>`;

    const track = document.createElement("div");
    track.className = "bar-track";

    const fill = document.createElement("div");
    fill.className = "bar-fill";
    fill.style.width = `${state.traits[key]}%`;

    track.appendChild(fill);
    row.append(labelRow, track);
    elements.traitBars.appendChild(row);
  });

  document.querySelector("#openMetric").textContent = Math.round(state.traits.openness);
  document.querySelector("#socialMetric").textContent = Math.round(state.traits.extraversion);
}

function updateTagCloud() {
  const sortedInterestTags = Object.entries(state.interests)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([name]) => name);

  state.tags = unique([
    ...state.tags,
    ...sortedInterestTags,
    state.traits.openness > 70 ? "高开放性" : "",
    state.traits.extraversion > 62 ? "外向表达" : "低压社交",
    state.traits.agreeableness > 64 ? "共情沟通" : "",
    state.traits.neuroticism > 58 ? "情绪雷达强" : ""
  ]).slice(0, 9);

  elements.implicitTags.innerHTML = "";
  state.tags.forEach((tag) => makeTag(tag, elements.implicitTags));
}

function inferMbtiLike() {
  const first = state.traits.extraversion >= 58 ? mbtiPairs.ie[1] : mbtiPairs.ie[0];
  const second = state.traits.openness >= 58 ? mbtiPairs.ns[0] : mbtiPairs.ns[1];
  const third = state.traits.agreeableness + state.traits.neuroticism / 4 >= 64 ? mbtiPairs.tf[1] : mbtiPairs.tf[0];
  const fourth = state.traits.conscientiousness >= 58 ? mbtiPairs.jp[0] : mbtiPairs.jp[1];
  state.implicitMbti = `${first}${second}${third}${fourth}-like`;
}

function getArchetype() {
  const topInterest = Object.entries(state.interests).sort((a, b) => b[1] - a[1])[0][0];

  if (state.traits.openness > 76 && topInterest === "审美影像") return "感官采样诗人";
  if (state.traits.conscientiousness > 64 && state.traits.openness > 62) return "系统化探索者";
  if (state.traits.extraversion > 68 && state.traits.agreeableness > 64) return "社交型共鸣者";
  if (state.traits.neuroticism > 62 && state.traits.agreeableness > 62) return "高敏感观察者";
  if (topInterest === "科技游戏") return "未来感实验者";
  if (topInterest === "运动户外") return "行动型生活家";
  return "探索型共鸣者";
}

function getSummary() {
  const strongest = traitMeta
    .map(([key, label]) => [label, state.traits[key]])
    .sort((a, b) => b[1] - a[1])[0][0];
  const topInterests = Object.entries(state.interests)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([name]) => name);

  return {
    title: `${getArchetype()} / ${state.implicitMbti}`,
    body: `目前最突出的维度是${strongest}。你的表达里反复出现${topInterests.join("、")}相关线索，说明你可能更容易通过具体体验、内容消费和意义联想来建立自我认识。`
  };
}

function analyzeChat(text) {
  const nextTraits = { ...state.traits };
  const nextTags = [];
  const messageLengthBoost = Math.min(text.length / 80, 5);

  chatSignals.forEach((signal) => {
    const matches = countMatches(text, signal.words);
    if (matches > 0) {
      nextTraits[signal.trait] = clamp(nextTraits[signal.trait] + matches * signal.amount + messageLengthBoost);
      nextTags.push(signal.tag);
    } else {
      nextTraits[signal.trait] = clamp(nextTraits[signal.trait] - 1.2, 18, 96);
    }
  });

  if (/[？?]/.test(text)) {
    nextTraits.openness = clamp(nextTraits.openness + 4);
    nextTags.push("提问驱动");
  }

  if (/(我觉得|我感觉|喜欢|讨厌|希望|担心)/.test(text)) {
    nextTraits.neuroticism = clamp(nextTraits.neuroticism + 2);
    nextTraits.agreeableness = clamp(nextTraits.agreeableness + 2);
  }

  state.traits = nextTraits;
  state.tags = unique([...nextTags, ...state.tags]);
  state.chatTexts.push(text);
  inferMbtiLike();
}

function botReply() {
  const summary = getSummary();
  const prompts = [
    "我先不把它当作结论，而是当作一个行为线索：你在描述时更关注体验背后的意义。",
    "你的表达里有不少自我观察，这类线索通常比直接问“你是不是某类人”更能减少自我标签的干扰。",
    "如果继续聊，可以说说你最近反复收藏或反复回看的内容，我会把它和兴趣画像合并分析。"
  ];
  const sampleCount = state.chatTexts.length;
  return `${summary.body}${sampleCount < 3 ? " " + prompts[sampleCount - 1] : ""}`;
}

function analyzeInterests(rawText) {
  const scores = {};
  Object.entries(interestLexicon).forEach(([category, words]) => {
    const matches = countMatches(rawText, words);
    scores[category] = clamp(20 + matches * 12 + Math.min(rawText.length / 60, 18));
  });

  const selectedPlatforms = [...document.querySelectorAll('#sourceForm input[type="checkbox"]:checked')]
    .map((item) => item.value);
  const platformBoost = Math.min(selectedPlatforms.length * 3, 12);

  Object.keys(scores).forEach((key) => {
    scores[key] = clamp(scores[key] + platformBoost);
  });

  state.interests = scores;

  const interestTags = Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => name);
  state.tags = unique([...interestTags, ...state.tags]);
}

function updateInterestList() {
  const sorted = Object.entries(state.interests).sort((a, b) => b[1] - a[1]);
  elements.interestList.innerHTML = "";

  sorted.forEach(([label, value]) => {
    const row = document.createElement("div");
    row.className = "interest-row";

    const labelRow = document.createElement("div");
    labelRow.className = "row-label";
    labelRow.innerHTML = `<span>${label}</span><strong>${Math.round(value)}%</strong>`;

    const track = document.createElement("div");
    track.className = "bar-track";
    const fill = document.createElement("div");
    fill.className = "bar-fill";
    fill.style.width = `${value}%`;
    track.appendChild(fill);

    row.append(labelRow, track);
    elements.interestList.appendChild(row);
  });

  const top = sorted.slice(0, 3).map(([name]) => name);
  elements.sourceSummary.textContent = `当前行为兴趣集中在${top.join("、")}。这些主题会被写入名片正面，并用于交友重合度计算。`;
  document.querySelector("#interestMetric").textContent = Math.round(sorted.reduce((sum, [, value]) => sum + value, 0) / sorted.length);
}

function updateCard() {
  const archetype = getArchetype();
  const topInterests = Object.entries(state.interests).sort((a, b) => b[1] - a[1]);
  const topInterestNames = topInterests.slice(0, 2).map(([name]) => name);
  const confidence = clamp(36 + state.chatTexts.length * 12 + tokenize(elements.historyInput.value).length * 1.4, 36, 94);
  const summary = getSummary();

  document.querySelector("#heroArchetype").textContent = archetype;
  document.querySelector("#heroInsight").textContent = summary.body;
  document.querySelector("#cardConfidence").textContent = `样本稳定度 ${Math.round(confidence)}%`;
  document.querySelector("#cardName").textContent = state.self.name;
  document.querySelector("#cardArchetype").textContent = archetype;
  document.querySelector("#cardMbti").textContent = state.implicitMbti;
  document.querySelector("#cardTopInterest").textContent = topInterestNames.join(" / ");
  document.querySelector("#cardCopy").textContent = summary.body;
  document.querySelector("#selfName").textContent = state.self.name;
  document.querySelector("#selfMbti").textContent = state.self.mbti;
  document.querySelector("#selfInterestText").textContent = state.self.interests;

  const cardTags = document.querySelector("#cardTags");
  cardTags.innerHTML = "";
  state.tags.slice(0, 6).forEach((tag) => makeTag(tag, cardTags));

  document.querySelector("#gapAnalysis").textContent = getGapAnalysis(topInterestNames);
}

function updateAiSummary() {
  const summary = getSummary();
  elements.aiSummaryTitle.textContent = summary.title;
  elements.aiSummary.textContent = summary.body;
}

function getGapAnalysis(topInterests) {
  const implicit = state.implicitMbti.replace("-like", "");
  const self = state.self.mbti;
  const differences = [];

  if (implicit[0] !== self[0]) {
    differences.push(implicit[0] === "E" ? "行为表达比自评更外放" : "行为表达比自评更内向蓄能");
  }
  if (implicit[1] !== self[1]) {
    differences.push(implicit[1] === "N" ? "内容偏好更抽象、联想和意义导向" : "兴趣记录更偏具体经验和当下生活");
  }
  if (implicit[2] !== self[2]) {
    differences.push(implicit[2] === "F" ? "语言中情绪与关系线索强于理性框架" : "表达中分析、结构和判断线索强于情绪描述");
  }
  if (implicit[3] !== self[3]) {
    differences.push(implicit[3] === "J" ? "行为轨迹比自评更有计划性" : "行为轨迹比自评更开放随性");
  }

  const selfInterestText = state.self.interests.toLowerCase();
  const missingInterest = topInterests.find((interest) => !selfInterestText.includes(interest.toLowerCase()));
  if (missingInterest) {
    differences.push(`你的行为兴趣中“${missingInterest}”更突出，但自我描述中没有明显提到`);
  }

  if (!differences.length) {
    return "当前潜在画像与自我认知基本一致；继续聊天与导入更多浏览记录后，可以观察更细的偏差。";
  }

  return `可能的认知差距：${differences.join("；")}。这不代表自评错误，而是提示你在不同场景中呈现出的侧面。`;
}

function refreshAll() {
  updateTraitBars();
  updateTagCloud();
  updateInterestList();
  updateAiSummary();
  updateCard();
  calculateMatch();
}

function handleChatSubmit(event) {
  event.preventDefault();
  const text = elements.chatInput.value.trim();
  if (!text) return;

  addMessage("user", text);
  analyzeChat(text);
  elements.chatInput.value = "";
  addMessage("bot", botReply());
  refreshAll();
}

function handleSourceSubmit(event) {
  event.preventDefault();
  const text = elements.historyInput.value.trim();
  if (!text) return;

  analyzeInterests(text);
  refreshAll();
}

function handleSelfSubmit(event) {
  event.preventDefault();
  state.self = {
    name: elements.nameInput.value.trim() || "未命名的探索者",
    mbti: elements.mbtiInput.value,
    interests: elements.selfInterestInput.value.trim() || "暂未填写兴趣描述。"
  };
  updateCard();
}

function flipProfileCard() {
  const flipped = elements.profileCard.classList.toggle("is-flipped");
  elements.flipCard.setAttribute("aria-pressed", String(flipped));
  elements.flipCard.textContent = flipped ? "翻回正面" : "翻转名片";
}

function classifyTextToInterestSet(text) {
  const categories = [];
  Object.entries(interestLexicon).forEach(([category, words]) => {
    if (countMatches(text, words) > 0) categories.push(category);
  });
  return categories;
}

function calculateMatch(event) {
  if (event) event.preventDefault();
  const friendText = elements.friendInput.value.trim();
  if (!friendText) return;

  const friendTokens = tokenize(friendText);
  const ownText = `${elements.historyInput.value} ${state.tags.join(" ")} ${Object.keys(state.interests).join(" ")}`;
  const ownTokens = tokenize(ownText);
  const tokenOverlap = friendTokens.filter((token) => ownTokens.some((ownToken) => ownToken.includes(token) || token.includes(ownToken)));
  const friendCategories = classifyTextToInterestSet(friendText);
  const ownTopCategories = Object.entries(state.interests)
    .filter(([, value]) => value >= 45)
    .map(([name]) => name);
  const categoryOverlap = friendCategories.filter((category) => ownTopCategories.includes(category));
  const score = clamp(28 + tokenOverlap.length * 8 + categoryOverlap.length * 13 + Math.min(state.traits.agreeableness / 6, 12), 16, 96);

  elements.matchScore.textContent = `${Math.round(score)}%`;
  elements.matchScore.closest(".match-score").style.background =
    `radial-gradient(circle at center, rgba(8, 10, 18, 0.92) 54%, transparent 56%), conic-gradient(var(--accent) 0deg, var(--primary) ${score * 3.6}deg, rgba(255, 255, 255, 0.12) ${score * 3.6}deg)`;

  const shared = unique([...tokenOverlap, ...categoryOverlap]).slice(0, 5);
  elements.matchTitle.textContent = shared.length
    ? `可以从“${shared.slice(0, 2).join(" + ")}”聊起`
    : "先用低压力的日常经历开启对话";
  elements.matchText.textContent = shared.length
    ? `你们共享的兴趣线索包括${shared.join("、")}。适合交换具体作品、收藏夹或最近一次体验，而不是只互报人格标签。`
    : "当前关键词交集较少，可以从最近喜欢的一首歌、一段视频或一个生活习惯开始，给系统更多可分析样本。";

  elements.matchTags.innerHTML = "";
  (shared.length ? shared : ["低压破冰", "补充兴趣", "开放聊天"]).forEach((tag) => makeTag(tag, elements.matchTags));
}

function bindEvents() {
  elements.chatForm.addEventListener("submit", handleChatSubmit);
  elements.sourceForm.addEventListener("submit", handleSourceSubmit);
  elements.selfForm.addEventListener("submit", handleSelfSubmit);
  elements.flipCard.addEventListener("click", flipProfileCard);
  elements.matchForm.addEventListener("submit", calculateMatch);

  elements.historyInput.addEventListener("input", () => {
    analyzeInterests(elements.historyInput.value);
    refreshAll();
  });
}

function init() {
  analyzeInterests(elements.historyInput.value);
  inferMbtiLike();
  bindEvents();
  refreshAll();
}

init();
