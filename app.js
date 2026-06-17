const STORAGE_KEY = "memirror-demo-state-v1";

const defaultMessages = [
  {
    role: "ai",
    text:
      "欢迎来到 MEMirror。这里没有标准答案，也没有测试题。你可以随便聊聊最近喜欢的东西、正在烦恼的事、和朋友的关系、学习工作状态，或者任何你想说的话。我会从你的表达方式中慢慢拼出你的另一面镜像。",
  },
];

const signalNames = ["表达风格", "情绪线索", "兴趣主题", "社交倾向", "决策方式"];

const interestCatalog = [
  "心理学",
  "电影",
  "音乐",
  "旅行",
  "美妆穿搭",
  "学习成长",
  "游戏",
  "二次元",
  "健身",
  "情感关系",
  "科技数码",
  "艺术设计",
  "美食",
  "摄影",
  "读书",
];

const platforms = [
  ["小红书", "审美、生活方式、消费灵感"],
  ["抖音", "即时兴趣、娱乐趋势、情绪触发"],
  ["B站", "长内容、学习偏好、圈层文化"],
  ["微博", "公共议题、热点关注、表达节奏"],
  ["豆瓣", "书影音、审美倾向、精神角落"],
  ["网易云音乐", "情绪表达、音乐偏好、回忆线索"],
];

const interestColors = [
  "#bda7ff",
  "#7be7ff",
  "#ff8ed1",
  "#9dffcf",
  "#ffd482",
  "#8fb3ff",
  "#ffa6a6",
  "#b8f7d4",
  "#c9b6ff",
  "#8be8d8",
];

const sampleUsers = [
  {
    name: "Mika｜城市漫游者",
    tags: ["电影", "旅行", "摄影", "美食", "艺术设计"],
    traits: ["外向但重视边界", "喜欢探索城市", "愿意交换生活灵感"],
  },
  {
    name: "Rin｜深夜歌单收藏家",
    tags: ["音乐", "心理学", "情感关系", "读书", "电影"],
    traits: ["慢热", "共情力强", "适合深度聊天"],
  },
  {
    name: "Neo｜科技成长型玩家",
    tags: ["科技数码", "游戏", "学习成长", "健身", "二次元"],
    traits: ["目标感强", "喜欢效率工具", "会用幽默破冰"],
  },
];

const sampleState = {
  userProfile: {
    nickname: "Echo",
    goal: "了解真实自我",
    interestMode: "sample",
  },
  selfPerception: {
    mbti: "INFP",
    keywords: "理性、慢热、共情、自由、审美",
    hobbies: "听歌、看电影、读心理学文章、散步、拍照、和熟悉的人深聊。",
    socialStyle: "更喜欢一对一深聊",
    strengths: "能理解复杂情绪，愿意认真倾听，也比较擅长把感受整理成文字。",
    struggles: "有时会想太多，面对冲突时容易先退后一步，需要安全感才会表达真实需求。",
    friendsView: "朋友觉得我温柔、细腻、有点慢热，但熟悉后很有梗。",
    desiredView: "希望别人看见我既感性又有判断力的一面，不只是安静或好说话。",
  },
  interestTags: [
    { name: "心理学", value: 88, selected: true },
    { name: "音乐", value: 82, selected: true },
    { name: "电影", value: 76, selected: true },
    { name: "读书", value: 62, selected: true },
    { name: "艺术设计", value: 56, selected: true },
    { name: "情感关系", value: 54, selected: true },
  ],
};

let state = loadState();
let onboardingStep = 1;
let toastTimer;

function createInitialState() {
  return {
    userProfile: {
      nickname: "",
      goal: "",
      interestMode: "",
      connectedPlatforms: [],
    },
    chatMessages: [...defaultMessages],
    selfPerception: {
      mbti: "",
      keywords: "",
      hobbies: "",
      socialStyle: "更喜欢一对一深聊",
      strengths: "",
      struggles: "",
      friendsView: "",
      desiredView: "",
    },
    interestTags: interestCatalog.map((name) => ({
      name,
      value: 40,
      selected: false,
    })),
    aiPersonalityProfile: {
      keywords: ["细腻观察", "深度表达", "审美敏感"],
      bigFive: {
        开放性: 78,
        尽责性: 58,
        外向性: 46,
        宜人性: 76,
        情绪敏感度: 68,
      },
      mbtiLike: "INFP / INFJ 相似",
      chatStyle: "表达细腻，倾向解释感受背后的原因",
      emotionStyle: "更愿意在安全语境中呈现真实情绪",
      socialEnergy: "偏好一对一、有意义的深度交流",
      friendTypes: "温和、稳定、能认真听你讲完的人",
      decisionStyle: "先感受价值是否契合，再考虑具体执行路径",
      signals: {
        表达风格: 46,
        情绪线索: 42,
        兴趣主题: 36,
        社交倾向: 38,
        决策方式: 34,
      },
    },
    gapAnalysis: null,
    friendMatchProfile: null,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const fallback = createInitialState();
    return {
      ...fallback,
      ...parsed,
      userProfile: { ...fallback.userProfile, ...parsed.userProfile },
      selfPerception: { ...fallback.selfPerception, ...parsed.selfPerception },
      aiPersonalityProfile: { ...fallback.aiPersonalityProfile, ...parsed.aiPersonalityProfile },
      chatMessages: parsed.chatMessages?.length ? parsed.chatMessages : [...defaultMessages],
      interestTags: mergeInterestTags(parsed.interestTags || fallback.interestTags),
    };
  } catch {
    return createInitialState();
  }
}

function mergeInterestTags(tags) {
  return interestCatalog.map((name) => {
    const found = tags.find((tag) => tag.name === name);
    return found || { name, value: 40, selected: false };
  });
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function $(selector) {
  return document.querySelector(selector);
}

function $all(selector) {
  return Array.from(document.querySelectorAll(selector));
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function splitTokens(value) {
  return String(value || "")
    .split(/[、,，\s]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 8);
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function scrollToSelector(selector) {
  document.querySelector(selector)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function initReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("visible");
      });
    },
    { threshold: 0.12 },
  );
  $all(".reveal").forEach((el) => observer.observe(el));
}

function initScrollButtons() {
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-scroll]");
    if (!button) return;
    scrollToSelector(button.dataset.scroll);
  });
}

function renderOnboarding() {
  $all("[data-step]").forEach((step) => {
    step.classList.toggle("active", Number(step.dataset.step) === onboardingStep);
  });
  $all("[data-step-dot]").forEach((dot) => {
    dot.classList.toggle("active", Number(dot.dataset.stepDot) === onboardingStep);
  });
  $("#prevStep").style.visibility = onboardingStep === 1 ? "hidden" : "visible";
  $("#nextStep").textContent = onboardingStep === 3 ? "完成并进入聊天" : "下一步";
  $("#nicknameInput").value = state.userProfile.nickname || "";
  $all("[data-goal]").forEach((button) => {
    button.classList.toggle("selected", button.dataset.goal === state.userProfile.goal);
  });
  $all("[data-interest-mode]").forEach((button) => {
    button.classList.toggle("selected", button.dataset.interestMode === state.userProfile.interestMode);
  });
}

function initOnboarding() {
  $("#goalChoices").addEventListener("click", (event) => {
    const button = event.target.closest("[data-goal]");
    if (!button) return;
    state.userProfile.goal = button.dataset.goal;
    saveState();
    renderOnboarding();
  });

  $all("[data-interest-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      state.userProfile.interestMode = button.dataset.interestMode;
      if (button.dataset.interestMode === "sample") applySampleInterests(false);
      saveState();
      renderOnboarding();
      renderInterests();
    });
  });

  $("#nicknameInput").addEventListener("input", (event) => {
    state.userProfile.nickname = event.target.value.trim();
    saveState();
    renderCard();
  });

  $("#prevStep").addEventListener("click", () => {
    onboardingStep = Math.max(1, onboardingStep - 1);
    renderOnboarding();
  });

  $("#nextStep").addEventListener("click", () => {
    if (onboardingStep === 1 && !state.userProfile.goal) {
      state.userProfile.goal = "了解真实自我";
    }
    if (onboardingStep === 2) {
      state.userProfile.nickname = $("#nicknameInput").value.trim() || "新的探索者";
    }
    if (onboardingStep === 3) {
      if (!state.userProfile.interestMode) state.userProfile.interestMode = "manual";
      saveState();
      showToast("引导已完成，可以开始自然聊天。");
      scrollToSelector("#chat");
      renderOnboarding();
      return;
    }
    onboardingStep += 1;
    saveState();
    renderOnboarding();
  });
}

function renderChat() {
  const container = $("#chatMessages");
  container.innerHTML = state.chatMessages
    .map(
      (message) => `
      <div class="message ${message.role === "user" ? "user" : "ai"}">
        <small>${message.role === "user" ? "你" : "MEMirror AI"}</small>
        ${escapeHtml(message.text)}
      </div>
    `,
    )
    .join("");
  container.scrollTop = container.scrollHeight;
  renderSignals();
}

function getUserChatText() {
  return state.chatMessages
    .filter((message) => message.role === "user")
    .map((message) => message.text)
    .join(" ");
}

function analyzeChatText(text) {
  const source = text.toLowerCase();
  const tests = {
    emotion: /感受|情绪|焦虑|开心|难过|喜欢|讨厌|压力|关系|朋友|孤独|安全感|治愈|烦|累|爱|共情|害怕/.test(source),
    interest: /电影|音乐|歌|旅行|读书|游戏|二次元|心理|摄影|美食|艺术|设计|学习|健身|科技|数码|穿搭|豆瓣|b站/.test(source),
    social: /朋友|社交|聚会|聊天|关系|同学|同事|家人|恋爱|边界|深聊|认识/.test(source),
    decision: /计划|目标|选择|决定|效率|未来|工作|学习|行动|复盘|成长|应该|想要|方向/.test(source),
    expressive: source.length > 80 || /因为|但是|其实|可能|也许|不过|所以|如果/.test(source),
  };

  const signals = {
    表达风格: Math.min(96, 42 + (tests.expressive ? 28 : 10) + Math.min(22, source.length / 22)),
    情绪线索: Math.min(96, 36 + (tests.emotion ? 38 : 8) + (tests.expressive ? 8 : 0)),
    兴趣主题: Math.min(96, 34 + (tests.interest ? 38 : 8) + countInterestHits(source) * 4),
    社交倾向: Math.min(96, 34 + (tests.social ? 36 : 9) + (tests.emotion ? 8 : 0)),
    决策方式: Math.min(96, 34 + (tests.decision ? 38 : 10) + (tests.expressive ? 6 : 0)),
  };

  const keywords = new Set();
  if (tests.expressive) keywords.add("细腻表达");
  if (tests.emotion) keywords.add("情绪觉察");
  if (tests.interest) keywords.add("兴趣驱动");
  if (tests.social) keywords.add("关系敏感");
  if (tests.decision) keywords.add("成长导向");
  if (source.length > 180) keywords.add("深度叙事");
  if (!keywords.size) {
    keywords.add("开放探索");
    keywords.add("轻量表达");
  }

  return {
    signals,
    keywords: Array.from(keywords),
    tests,
  };
}

function countInterestHits(source) {
  return interestCatalog.reduce((count, tag) => count + (source.includes(tag.toLowerCase()) ? 1 : 0), 0);
}

function buildAiReply(userText) {
  const analysis = analyzeChatText(userText);
  const options = [];
  if (analysis.tests.emotion) {
    options.push("我注意到你会把事情和感受一起描述，这通常说明你很在意体验本身，而不只是事情有没有完成。");
  }
  if (analysis.tests.interest) {
    options.push("你提到的兴趣线索很有画面感，我会把它们作为你注意力结构的一部分保存下来。");
  }
  if (analysis.tests.social) {
    options.push("你在关系相关的表达里比较重视安全感和理解感，可能更适合有质量的互动，而不是单纯热闹。");
  }
  if (analysis.tests.decision) {
    options.push("你似乎会在目标、选择和感受之间来回校准，这是一种先确认意义再行动的决策方式。");
  }
  if (!options.length) {
    options.push("我先记录下你的表达节奏。你可以继续聊一点最近真正占据你注意力的事情，越自然越好。");
  }
  return `${options[0]} 如果愿意，也可以继续说说：这件事为什么对你重要？`;
}

function updateAiProfileFromChat() {
  const text = getUserChatText();
  const analysis = analyzeChatText(text);
  const selectedInterests = getSelectedInterests();
  const openBoost = selectedInterests.some((item) => ["艺术设计", "电影", "音乐", "旅行", "读书"].includes(item.name)) ? 10 : 0;
  const socialScore = Math.round(analysis.signals.社交倾向);
  const expressiveScore = Math.round(analysis.signals.表达风格);
  const emotionScore = Math.round(analysis.signals.情绪线索);

  state.aiPersonalityProfile = {
    ...state.aiPersonalityProfile,
    keywords: [...new Set([...analysis.keywords, ...inferInterestKeywords(selectedInterests)])].slice(0, 7),
    bigFive: {
      开放性: clamp(60 + openBoost + countInterestHits(text.toLowerCase()) * 3, 45, 96),
      尽责性: clamp(Math.round(42 + analysis.signals.决策方式 * 0.45), 36, 90),
      外向性: clamp(Math.round(28 + socialScore * 0.46), 24, 88),
      宜人性: clamp(Math.round(46 + emotionScore * 0.42), 42, 94),
      情绪敏感度: clamp(Math.round(36 + emotionScore * 0.58), 35, 96),
    },
    mbtiLike: inferMbtiLike(socialScore, expressiveScore, emotionScore),
    chatStyle:
      expressiveScore > 68
        ? "表达具有解释和铺垫，倾向把经历、原因与感受放在一起说清楚"
        : "表达相对克制，会先抛出关键线索，再逐步展开",
    emotionStyle:
      emotionScore > 68
        ? "能捕捉细微情绪变化，常用体验和关系来理解自己"
        : "更习惯先描述事实，再在安全语境中补充感受",
    socialEnergy:
      socialScore > 70 ? "有表达欲，但更偏好有意义、有回应的互动" : "偏好低压力、一对一或小范围的稳定交流",
    friendTypes: inferFriendTypes(selectedInterests, analysis.tests),
    decisionStyle:
      analysis.signals.决策方式 > 70
        ? "会综合目标、意义和长期收益后再行动"
        : "常先确认内在感受是否舒服，再逐渐形成选择",
    signals: analysis.signals,
  };
  saveState();
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function inferInterestKeywords(selectedInterests) {
  const names = selectedInterests.map((item) => item.name);
  const result = [];
  if (names.some((name) => ["电影", "音乐", "读书", "艺术设计"].includes(name))) result.push("审美敏感");
  if (names.some((name) => ["心理学", "情感关系"].includes(name))) result.push("自我探索");
  if (names.some((name) => ["旅行", "摄影", "美食"].includes(name))) result.push("生活采样");
  if (names.some((name) => ["学习成长", "科技数码"].includes(name))) result.push("成长导向");
  if (names.some((name) => ["游戏", "二次元"].includes(name))) result.push("想象力强");
  return result;
}

function inferMbtiLike(socialScore, expressiveScore, emotionScore) {
  if (socialScore > 72 && emotionScore > 70) return "ENFP / ENFJ 相似";
  if (socialScore < 58 && emotionScore > 66) return "INFP / INFJ 相似";
  if (expressiveScore > 72 && emotionScore < 62) return "ENTP / INTP 相似";
  return "INFJ / ENFP 相似";
}

function inferFriendTypes(selectedInterests, tests) {
  const top = selectedInterests.slice(0, 3).map((item) => item.name).join("、");
  if (tests.social) return `能深聊、尊重边界，也愿意一起探索 ${top || "共同兴趣"} 的朋友`;
  if (tests.interest) return `愿意交换作品、歌单、观点和生活灵感的朋友`;
  return "温和、稳定、能认真听你讲完的人";
}

function renderSignals() {
  const signals = state.aiPersonalityProfile.signals || createInitialState().aiPersonalityProfile.signals;
  const average = Math.round(Object.values(signals).reduce((sum, value) => sum + value, 0) / signalNames.length);
  $("#signalConfidence").textContent = average > 70 ? "线索较丰富" : average > 52 ? "正在形成画像" : "正在积累线索";
  $("#signalList").innerHTML = signalNames
    .map(
      (name) => `
      <div class="signal-item">
        <strong>${name}<span>${Math.round(signals[name])}%</span></strong>
        <div class="meter"><i style="width:${Math.round(signals[name])}%"></i></div>
      </div>
    `,
    )
    .join("");
}

function initChat() {
  $("#chatForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("#chatText");
    const text = input.value.trim();
    if (!text) return;
    state.chatMessages.push({ role: "user", text });
    input.value = "";
    updateAiProfileFromChat();
    state.chatMessages.push({ role: "ai", text: buildAiReply(text) });
    updateAiProfileFromChat();
    saveState();
    renderChat();
    renderCard();
  });

  $("#seedChat").addEventListener("click", () => {
    const prompts = [
      "最近有什么让你反复想起的小事？",
      "你最近最愿意花时间看的内容是什么？为什么会被它吸引？",
      "和朋友相处时，什么瞬间会让你觉得很舒服？",
      "如果把最近的生活状态形容成一首歌或一部电影，会是什么？",
    ];
    $("#chatText").value = prompts[Math.floor(Math.random() * prompts.length)];
    $("#chatText").focus();
  });

  $("#generateProfileFromChat").addEventListener("click", () => {
    updateAiProfileFromChat();
    renderCard();
    drawBigFive();
    showToast("已根据当前聊天线索更新人格画像。");
    scrollToSelector("#result");
  });
}

function readSelfForm() {
  state.selfPerception = {
    mbti: $("#mbti").value,
    keywords: $("#keywords").value.trim(),
    hobbies: $("#hobbies").value.trim(),
    socialStyle: $("#socialStyle").value,
    strengths: $("#strengths").value.trim(),
    struggles: $("#struggles").value.trim(),
    friendsView: $("#friendsView").value.trim(),
    desiredView: $("#desiredView").value.trim(),
  };
}

function renderSelfForm() {
  const self = state.selfPerception;
  $("#mbti").value = self.mbti || "";
  $("#keywords").value = self.keywords || "";
  $("#hobbies").value = self.hobbies || "";
  $("#socialStyle").value = self.socialStyle || "更喜欢一对一深聊";
  $("#strengths").value = self.strengths || "";
  $("#struggles").value = self.struggles || "";
  $("#friendsView").value = self.friendsView || "";
  $("#desiredView").value = self.desiredView || "";
}

function initSelfForm() {
  $("#selfForm").addEventListener("submit", (event) => {
    event.preventDefault();
    readSelfForm();
    saveState();
    renderCard();
    showToast("自我认知已保存。");
  });

  $("#fillSelfSample").addEventListener("click", () => {
    state.selfPerception = { ...state.selfPerception, ...sampleState.selfPerception };
    saveState();
    renderSelfForm();
    renderCard();
    showToast("已填入示例自我认知，可继续修改。");
  });
}

function getSelectedInterests() {
  return state.interestTags
    .filter((tag) => tag.selected)
    .sort((a, b) => b.value - a.value);
}

function applySampleInterests(show = true) {
  state.interestTags = interestCatalog.map((name) => {
    const sample = sampleState.interestTags.find((tag) => tag.name === name);
    return sample ? { ...sample } : { name, value: 28, selected: false };
  });
  if (show) showToast("已应用示例兴趣数据。");
}

function renderPlatforms() {
  const connected = state.userProfile.connectedPlatforms || [];
  $("#platformGrid").innerHTML = platforms
    .map(([name, desc]) => {
      const active = connected.includes(name);
      return `
        <div class="platform-card">
          <div>
            <strong>${name}</strong>
            <span>${desc}</span>
          </div>
          <button class="${active ? "primary-button" : "ghost-button"} small" data-platform="${name}">
            ${active ? "已模拟连接" : "模拟连接"}
          </button>
        </div>
      `;
    })
    .join("");
}

function renderInterests() {
  renderPlatforms();
  $("#interestTagCloud").innerHTML = state.interestTags
    .map(
      (tag) => `
      <button class="${tag.selected ? "selected" : ""}" data-interest="${tag.name}">
        ${tag.name}
      </button>
    `,
    )
    .join("");

  const selected = getSelectedInterests();
  $("#interestSliders").innerHTML = selected.length
    ? selected
        .map(
          (tag) => `
        <div class="slider-row">
          <label><span>${tag.name}</span><strong>${tag.value}%</strong></label>
          <input type="range" min="5" max="100" value="${tag.value}" data-interest-range="${tag.name}" />
        </div>
      `,
        )
        .join("")
    : `<p class="fine-print">请先选择兴趣标签，或使用示例兴趣数据。</p>`;
  drawInterestChart();
}

function initInterests() {
  $("#platformGrid").addEventListener("click", (event) => {
    const button = event.target.closest("[data-platform]");
    if (!button) return;
    const platform = button.dataset.platform;
    const connected = new Set(state.userProfile.connectedPlatforms || []);
    if (connected.has(platform)) {
      connected.delete(platform);
    } else {
      connected.add(platform);
      addPlatformSample(platform);
    }
    state.userProfile.connectedPlatforms = Array.from(connected);
    saveState();
    renderInterests();
    showToast(`${platform} 已${connected.has(platform) ? "模拟连接" : "取消连接"}。`);
  });

  $("#interestTagCloud").addEventListener("click", (event) => {
    const button = event.target.closest("[data-interest]");
    if (!button) return;
    const tag = state.interestTags.find((item) => item.name === button.dataset.interest);
    tag.selected = !tag.selected;
    if (tag.selected && tag.value < 35) tag.value = 45;
    saveState();
    renderInterests();
  });

  $("#interestSliders").addEventListener("input", (event) => {
    const input = event.target.closest("[data-interest-range]");
    if (!input) return;
    const tag = state.interestTags.find((item) => item.name === input.dataset.interestRange);
    tag.value = Number(input.value);
    saveState();
    renderInterests();
  });

  $("#useSampleInterests").addEventListener("click", () => {
    applySampleInterests();
    saveState();
    renderInterests();
  });

  $("#generateInterestChart").addEventListener("click", () => {
    drawInterestChart();
    updateAiProfileFromChat();
    renderCard();
    showToast("兴趣分布图已生成。");
  });
}

function addPlatformSample(platform) {
  const map = {
    小红书: ["美妆穿搭", "旅行", "摄影", "美食", "艺术设计"],
    抖音: ["音乐", "美食", "健身", "情感关系"],
    B站: ["学习成长", "游戏", "二次元", "科技数码"],
    微博: ["情感关系", "电影", "科技数码"],
    豆瓣: ["电影", "读书", "心理学", "音乐"],
    网易云音乐: ["音乐", "情感关系", "心理学"],
  };
  (map[platform] || []).forEach((name, index) => {
    const tag = state.interestTags.find((item) => item.name === name);
    if (!tag) return;
    tag.selected = true;
    tag.value = Math.min(100, Math.max(tag.value, 48 + index * 8));
  });
}

function drawInterestChart() {
  const canvas = $("#interestCanvas");
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const cx = width / 2;
  const cy = height / 2;
  const radius = 112;
  const selected = getSelectedInterests().slice(0, 8);
  ctx.clearRect(0, 0, width, height);

  if (!selected.length) {
    ctx.fillStyle = "rgba(247, 243, 255, 0.62)";
    ctx.font = "16px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("等待兴趣标签", cx, cy);
    $("#interestLegend").innerHTML = "";
    $("#interestSummary").textContent = "选择标签后生成";
    return;
  }

  const total = selected.reduce((sum, item) => sum + item.value, 0);
  let start = -Math.PI / 2;
  selected.forEach((item, index) => {
    const angle = (item.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, start, start + angle);
    ctx.lineWidth = 34;
    ctx.strokeStyle = interestColors[index % interestColors.length];
    ctx.lineCap = "round";
    ctx.stroke();
    start += angle;
  });

  const gradient = ctx.createLinearGradient(cx - 40, cy - 40, cx + 60, cy + 60);
  gradient.addColorStop(0, "#f7f3ff");
  gradient.addColorStop(1, "#7be7ff");
  ctx.fillStyle = gradient;
  ctx.font = "800 26px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`${selected.length}`, cx, cy - 4);
  ctx.fillStyle = "rgba(247, 243, 255, 0.62)";
  ctx.font = "13px Inter, sans-serif";
  ctx.fillText("核心兴趣", cx, cy + 22);

  $("#interestSummary").textContent = `TOP：${selected
    .slice(0, 3)
    .map((item) => item.name)
    .join(" · ")}`;
  $("#interestLegend").innerHTML = selected
    .map(
      (item, index) => `
      <div class="legend-item">
        <span><i style="background:${interestColors[index % interestColors.length]}"></i>${item.name}</span>
        <strong>${item.value}%</strong>
      </div>
    `,
    )
    .join("");
}

function renderCard() {
  const ai = state.aiPersonalityProfile;
  const self = state.selfPerception;
  const nickname = state.userProfile.nickname || "MEMirror User";
  $("#cardNickname").textContent = nickname;
  $("#aiHeadline").textContent = buildAiHeadline();
  $("#aiKeywords").innerHTML = ai.keywords.map((keyword) => `<span>${escapeHtml(keyword)}</span>`).join("");
  $("#aiMetrics").innerHTML = [
    ["MBTI 相似类型", ai.mbtiLike],
    ["聊天风格", ai.chatStyle],
    ["情绪表达方式", ai.emotionStyle],
    ["社交能量", ai.socialEnergy],
    ["适合的朋友类型", ai.friendTypes],
  ]
    .map((item) => `<div class="metric"><strong>${item[0]}</strong><span>${escapeHtml(item[1])}</span></div>`)
    .join("");

  $("#selfMbtiBack").textContent = self.mbti ? `自评 ${self.mbti}` : "MBTI 未填写";
  $("#selfHeadline").textContent = self.desiredView || "我希望被认真理解，而不是被快速定义。";
  const selfKeywords = splitTokens(self.keywords).length ? splitTokens(self.keywords) : ["等待填写", "可被更新"];
  $("#selfKeywordsBack").innerHTML = selfKeywords.map((keyword) => `<span>${escapeHtml(keyword)}</span>`).join("");
  $("#selfBackContent").innerHTML = [
    ["兴趣描述", self.hobbies || "尚未填写兴趣爱好"],
    ["自认为的优势", self.strengths || "尚未填写优势"],
    ["当前困扰", self.struggles || "尚未填写困扰"],
    ["朋友眼中的我", self.friendsView || "尚未填写朋友评价"],
    ["希望别人看到的自己", self.desiredView || "尚未填写期待被理解的方式"],
  ]
    .map((item) => `<div class="metric"><strong>${item[0]}</strong><span>${escapeHtml(item[1])}</span></div>`)
    .join("");

  $("#heroStyle").textContent = ai.chatStyle.split("，")[0] || "温和 / 细腻";
  const topInterests = getSelectedInterests()
    .slice(0, 3)
    .map((item) => item.name)
    .join(" · ");
  $("#heroInterest").textContent = topInterests || "心理学 · 音乐 · 电影";
  drawBigFive();
}

function buildAiHeadline() {
  const keywords = state.aiPersonalityProfile.keywords;
  if (keywords.includes("兴趣驱动") && keywords.includes("情绪觉察")) return "由兴趣牵引的细腻感受者";
  if (keywords.includes("成长导向")) return "在意义和行动之间校准的成长探索者";
  if (keywords.includes("关系敏感")) return "重视安全感的深度连接者";
  return "深度表达的温柔探索者";
}

function drawBigFive() {
  const canvas = $("#bigFiveCanvas");
  const ctx = canvas.getContext("2d");
  const data = state.aiPersonalityProfile.bigFive;
  const labels = Object.keys(data);
  const values = Object.values(data);
  const cx = canvas.width / 2;
  const cy = canvas.height / 2 + 8;
  const radius = 78;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.fillStyle = "rgba(247,243,255,0.56)";
  ctx.font = "11px Inter, sans-serif";
  ctx.textAlign = "center";

  for (let level = 1; level <= 4; level += 1) {
    ctx.beginPath();
    labels.forEach((_, index) => {
      const angle = -Math.PI / 2 + (index / labels.length) * Math.PI * 2;
      const r = (radius * level) / 4;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.stroke();
  }

  labels.forEach((label, index) => {
    const angle = -Math.PI / 2 + (index / labels.length) * Math.PI * 2;
    const x = cx + Math.cos(angle) * (radius + 30);
    const y = cy + Math.sin(angle) * (radius + 25);
    ctx.fillText(label, x, y);
  });

  ctx.beginPath();
  values.forEach((value, index) => {
    const angle = -Math.PI / 2 + (index / values.length) * Math.PI * 2;
    const r = (radius * value) / 100;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  const gradient = ctx.createLinearGradient(40, 40, 230, 200);
  gradient.addColorStop(0, "rgba(189,167,255,0.58)");
  gradient.addColorStop(1, "rgba(123,231,255,0.38)");
  ctx.fillStyle = gradient;
  ctx.strokeStyle = "rgba(123,231,255,0.9)";
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
}

function initResult() {
  $("#generateFullProfile").addEventListener("click", () => {
    readSelfForm();
    updateAiProfileFromChat();
    saveState();
    renderCard();
    drawInterestChart();
    showToast("人格画像已更新。");
  });
  $("#flipCard").addEventListener("click", () => $("#personalityCard").classList.toggle("flipped"));
  $("#personalityCard").addEventListener("click", () => $("#personalityCard").classList.toggle("flipped"));
  $("#personalityCard").addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      $("#personalityCard").classList.toggle("flipped");
    }
  });
}

function buildGapAnalysis() {
  const self = state.selfPerception;
  const ai = state.aiPersonalityProfile;
  const selfKeywords = splitTokens(self.keywords);
  const aiKeywords = ai.keywords;
  const selected = getSelectedInterests();
  const topInterests = selected.slice(0, 5).map((item) => item.name);
  const mbtiClose =
    self.mbti && ai.mbtiLike.includes(self.mbti.slice(0, 2))
      ? "较接近"
      : self.mbti
        ? "部分接近"
        : "需要更多自评信息";
  const common = selfKeywords.filter((keyword) => aiKeywords.some((aiKeyword) => aiKeyword.includes(keyword) || keyword.includes(aiKeyword)));

  state.gapAnalysis = {
    consistent:
      common.length > 0
        ? `你自我关键词中的 ${common.join("、")} 与聊天中呈现出的线索有重叠。`
        : "你在自我描述和聊天表达中都呈现出愿意探索自己的倾向，只是使用的语言不同。",
    different:
      ai.signals.表达风格 > 68 && /内向|慢热|安静/.test(self.keywords + self.socialStyle)
        ? "你认为自己偏内向或慢热，但在聊天中展现出较强的表达欲。也许你不是不喜欢社交，而是更偏好有意义、有深度的交流。"
        : "AI 观察到的你更强调表达过程中的情绪和兴趣线索，而自我认知更集中在稳定标签和他人印象上。",
    underestimated:
      ai.bigFive.开放性 > 74
        ? "你可能低估了自己的开放性。兴趣和表达中出现了较多审美、故事和自我探索线索。"
        : "你可能低估了自己整理复杂感受的能力，尤其是在安全语境中逐步表达真实想法的能力。",
    overestimated:
      /理性|冷静|效率|目标/.test(self.keywords + self.strengths)
        ? "你自我描述中强调理性，但兴趣数据和聊天中也有艺术、情感和故事类内容，说明你可能比自己想象中更感性。"
        : "你可能把某些阶段性的状态当成了固定性格，例如慢热、犹豫或敏感都可能与当下关系安全感有关。",
    hiddenInterest: topInterests.length
      ? `兴趣数据中隐藏的你集中在 ${topInterests.join("、")}。这些主题说明你的注意力不只在功能性信息，也在寻找情绪共鸣和身份表达。`
      : "当前兴趣数据还不够丰富。选择更多兴趣标签后，可以更清晰地看到隐藏的注意力结构。",
    mbtiClose,
    advice:
      "建议把这份画像当成一次自我观察，而不是结论。你可以继续和 MEMirror 聊不同场景下的自己，比如亲密关系、学习工作、独处和做决定时的状态。",
  };
  saveState();
}

function renderReport() {
  if (!state.gapAnalysis) {
    $("#gapReport").innerHTML = `
      <div class="report-block">
        <strong>等待生成</strong>
        <p>完成聊天、自我认知和兴趣数据后，点击 “生成报告” 查看温和的认知差距分析。</p>
      </div>
    `;
    return;
  }
  const report = state.gapAnalysis;
  const blocks = [
    ["一致之处", report.consistent],
    ["差异之处", report.different],
    ["你可能低估了自己的地方", report.underestimated],
    ["你可能高估了自己的地方", report.overestimated],
    ["兴趣数据中隐藏的你", report.hiddenInterest],
    ["与 MBTI 自评的接近程度", `当前判断：${report.mbtiClose}。该结论只基于 demo 数据，不代表正式人格测评。`],
    ["给你的成长建议", report.advice],
  ];
  $("#gapReport").innerHTML = blocks
    .map((block) => `<div class="report-block"><strong>${block[0]}</strong><p>${escapeHtml(block[1])}</p></div>`)
    .join("");
}

function initReport() {
  $("#generateReport").addEventListener("click", () => {
    readSelfForm();
    updateAiProfileFromChat();
    buildGapAnalysis();
    renderReport();
    showToast("认知差距报告已生成。");
  });
}

function buildResume() {
  updateAiProfileFromChat();
  const ai = state.aiPersonalityProfile;
  const selected = getSelectedInterests();
  const topFive = selected.slice(0, 5).map((item) => item.name);
  const intro = `我是${state.userProfile.nickname || "一个正在认识自己的人"}，${buildAiHeadline()}，喜欢${topFive.slice(0, 3).join("、") || "探索新的兴趣"}，更适合在真诚、低压力的互动里慢慢靠近。`;
  state.friendMatchProfile = {
    tags: ai.keywords.slice(0, 6),
    topInterests: topFive,
    interaction: ai.socialEnergy,
    topics: topFive.length ? `${topFive.join("、")}，以及最近让人反复想起的小事` : "心理学、音乐、电影和生活观察",
    tips: "给我一点回应和安全感，我通常会越聊越真实；不需要立刻热络，但希望彼此真诚。",
    intro,
  };
  saveState();
}

function renderResume() {
  if (!state.friendMatchProfile) {
    $("#friendResume").innerHTML = `
      <div class="resume-block">
        <strong>等待生成</strong>
        <p>点击 “生成交友简历” 后，MEMirror 会把人格标签、兴趣 TOP 5 和相处提示整理成可分享版本。</p>
      </div>
    `;
    return;
  }
  const resume = state.friendMatchProfile;
  const blocks = [
    ["我的个性标签", resume.tags.join(" · ")],
    ["我的兴趣 TOP 5", resume.topInterests.join(" · ") || "等待兴趣数据"],
    ["我适合的相处方式", resume.interaction],
    ["我喜欢的话题", resume.topics],
    ["和我相处的小提示", resume.tips],
    ["一句话介绍我", resume.intro],
  ];
  $("#friendResume").innerHTML = blocks
    .map((block) => `<div class="resume-block"><strong>${block[0]}</strong><p>${escapeHtml(block[1])}</p></div>`)
    .join("");
}

function renderSampleUsers() {
  $("#sampleUserSelect").innerHTML = sampleUsers.map((user, index) => `<option value="${index}">${user.name}</option>`).join("");
}

function runMatch() {
  if (!state.friendMatchProfile) buildResume();
  const selectedUser = sampleUsers[Number($("#sampleUserSelect").value)];
  const mine = state.friendMatchProfile.topInterests.length ? state.friendMatchProfile.topInterests : getSelectedInterests().slice(0, 5).map((item) => item.name);
  const common = mine.filter((tag) => selectedUser.tags.includes(tag));
  const complement = selectedUser.tags.filter((tag) => !mine.includes(tag)).slice(0, 3);
  const score = clamp(48 + common.length * 10 + Math.min(mine.length, selectedUser.tags.length) * 2, 42, 96);
  const activities = common.includes("电影")
    ? "一起看电影、看展、交换歌单"
    : common.includes("音乐")
      ? "交换歌单、深夜散步、聊喜欢的歌词"
      : common.includes("游戏")
        ? "一起打游戏、分享效率工具和新番"
        : "一起逛展、喝咖啡、做一次深度聊天";

  $("#matchResult").innerHTML = `
    <div class="match-block">
      <strong>你们的兴趣重合度为 ${score}%</strong>
      <p>共同兴趣集中在 ${common.join("、") || "生活观察与自我探索"}。</p>
    </div>
    <div class="match-block">
      <strong>共同兴趣</strong>
      <p>${common.join(" · ") || "暂无明显重合，可通过聊天继续发现"}</p>
    </div>
    <div class="match-block">
      <strong>互补点</strong>
      <p>${complement.join(" · ") || "兴趣结构较接近，互补点较少"}</p>
    </div>
    <div class="match-block">
      <strong>适合一起做的活动</strong>
      <p>${activities}</p>
    </div>
    <div class="match-block">
      <strong>相处建议</strong>
      <p>你们适合从共同内容切入，再逐步聊到各自的生活节奏和关系边界。</p>
    </div>
  `;
}

function initFriends() {
  $("#generateResume").addEventListener("click", () => {
    buildResume();
    renderResume();
    showToast("交友简历已生成。");
  });
  $("#runMatch").addEventListener("click", runMatch);
}

function clearData() {
  localStorage.removeItem(STORAGE_KEY);
  state = createInitialState();
  onboardingStep = 1;
  saveState();
  renderAll();
  showToast("已清除本地数据，可以重新开始。");
  scrollToSelector("#landing");
}

function initClearData() {
  $("#clearData").addEventListener("click", clearData);
  $("#clearDataTop").addEventListener("click", clearData);
}

function renderAll() {
  renderOnboarding();
  renderChat();
  renderSelfForm();
  renderInterests();
  renderCard();
  renderReport();
  renderResume();
  renderSampleUsers();
}

function init() {
  initReveal();
  initScrollButtons();
  initOnboarding();
  initChat();
  initSelfForm();
  initInterests();
  initResult();
  initReport();
  initFriends();
  initClearData();
  renderAll();
}

document.addEventListener("DOMContentLoaded", init);
