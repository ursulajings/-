const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const palette = ["#8158ff", "#24c6c8", "#ff8aae", "#ffbd59", "#5f7cff", "#52d29d"];

const state = {
  topics: [
    { label: "心理学", value: 24 },
    { label: "电影", value: 18 },
    { label: "旅行", value: 16 },
    { label: "校园生活", value: 15 },
    { label: "情绪成长", value: 14 },
    { label: "生活方式", value: 13 }
  ],
  self: {
    mbti: "INFJ",
    keywords: ["敏感", "认真", "慢热"],
    hobbies: "阅读、心理学、看电影、旅行",
    social: "慢热但重视深度交流",
    wish: "希望别人看到我温柔、靠谱，也有自己的想法。",
    bio: "我喜欢理解人和世界，也希望在关系里保持真诚和边界。"
  }
};

const botReplies = [
  "我听到你很在意这件事背后的意义。你通常会先自己想清楚，再和别人讨论吗？",
  "这个表达里有一种既想靠近、又想保留安全距离的感觉。你更喜欢深聊，还是轻松陪伴？",
  "你提到的兴趣很有画面感。小ME 会把它记为开放性、审美体验和情绪调节的线索。",
  "听起来你会认真考虑后果，也会照顾他人的感受。做选择时，你更相信直觉还是证据？",
  "谢谢你告诉我这些。它不需要马上有结论，我们可以先把你的关注点慢慢整理出来。"
];

const personaData = {
  A: {
    text: "电影、心理学、旅行、校园生活、情绪成长",
    interest: 78,
    personality: 64,
    chat: 81,
    common: "心理学、电影、旅行、情绪成长",
    complement: "你更偏表达，对方更偏倾听，适合从轻松话题慢慢进入深度交流。",
    ice: "最近看过的一部电影、理想中的旅行方式、对 MBTI 的看法、校园生活中最治愈的瞬间",
    tip: "先交换兴趣故事，再谈观点差异；对方可能需要一点时间建立安全感。"
  },
  B: {
    text: "游戏、科技、科幻、剪辑、效率工具",
    interest: 56,
    personality: 72,
    chat: 69,
    common: "电影、效率工具、科幻内容",
    complement: "你更关注情绪意义，对方更喜欢结构和方法，适合互相补充看问题的角度。",
    ice: "最近沉迷的一个工具、最喜欢的科幻设定、游戏里印象深的角色",
    tip: "用具体案例开始聊天，再分享感受；这样能降低抽象表达带来的距离感。"
  },
  C: {
    text: "运动、露营、生活方式、美食、短途旅行",
    interest: 62,
    personality: 68,
    chat: 74,
    common: "旅行、生活方式、情绪放松",
    complement: "你更擅长内在觉察，对方更擅长把想法落实成行动计划。",
    ice: "最近想去的城市、理想周末、最能恢复能量的一件小事",
    tip: "可以把深度话题和现实活动结合起来，例如边散步边聊天。"
  }
};

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function switchSection(targetId) {
  $$(".page-section").forEach((section) => {
    section.classList.toggle("is-visible", section.id === targetId);
  });
  $$(".nav-link").forEach((button) => {
    const active = button.dataset.target === targetId;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
  drawAllCharts();
}

function bindNavigation() {
  $$("[data-target]").forEach((element) => {
    element.addEventListener("click", () => switchSection(element.dataset.target));
  });
}

function appendMessage(kind, sender, text) {
  const windowEl = $("#chatWindow");
  const node = document.createElement("div");
  node.className = `message ${kind}`;
  node.innerHTML = `<span class="sender"></span><p></p>`;
  node.querySelector(".sender").textContent = sender;
  node.querySelector("p").textContent = text;
  windowEl.appendChild(node);
  windowEl.scrollTop = windowEl.scrollHeight;
}

function bindChat() {
  $("#chatForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("#chatText");
    const value = input.value.trim();
    if (!value) {
      showToast("可以随便说一点近况，小ME 会自然回应。");
      return;
    }

    appendMessage("user", "你", value);
    input.value = "";

    const reply = getContextualReply(value);
    window.setTimeout(() => appendMessage("bot", "小ME", reply), 360);
    updateSignals(value);
  });

  $("#voiceButton").addEventListener("click", () => {
    showToast("语音聊天入口已预留：原型中会转写为文字后交给小ME分析。");
  });
}

function getContextualReply(value) {
  const text = value.toLowerCase();
  if (text.includes("焦虑") || text.includes("压力") || text.includes("难过")) {
    return "听起来你最近承受了不少压力。你更希望现在有人帮你一起分析，还是先被理解和陪伴一下？";
  }
  if (text.includes("朋友") || text.includes("关系") || text.includes("社交")) {
    return "你很关注关系里的感受和边界。和朋友相处时，你更容易主动表达，还是等对方先靠近？";
  }
  if (text.includes("未来") || text.includes("计划") || text.includes("选择")) {
    return "你似乎会认真权衡未来选择。让你犹豫的更多是机会太多，还是担心选择后失去别的可能？";
  }
  if (text.includes("喜欢") || text.includes("兴趣") || text.includes("电影") || text.includes("旅行")) {
    return "这个兴趣很适合观察你的开放性和情绪补给方式。它吸引你的是新鲜感、审美，还是能让你暂时离开日常？";
  }
  return botReplies[Math.floor(Math.random() * botReplies.length)];
}

function updateSignals(text) {
  const candidates = ["表达主动度", "情绪觉察", "深度交流", "安全感需求", "开放体验", "价值探索"];
  const grid = $("#signalGrid");
  const seed = text.length % candidates.length;
  const signal = candidates[seed];
  if (!Array.from(grid.children).some((item) => item.textContent === signal)) {
    const span = document.createElement("span");
    span.textContent = signal;
    grid.prepend(span);
  }
}

function bindInterest() {
  $$(".source-card").forEach((button) => {
    button.addEventListener("click", () => {
      button.classList.toggle("is-linked");
      showToast(`${button.dataset.source} 数据已模拟关联：仅分析主题，不展示具体内容。`);
    });
  });

  $("#analyzeInterest").addEventListener("click", () => {
    const text = $("#interestText").value.trim();
    const words = normalizeWords(text);
    state.topics = buildTopics(words);
    renderTopics();
    drawPieChart($("#interestPie"), state.topics);
    $("#interestStability").textContent = getInterestSummary(words);
    showToast("兴趣分布已更新，并补充到 AI 观察人格中。");
  });
}

function normalizeWords(text) {
  return text
    .split(/[、,，\s\n/]+/)
    .map((word) => word.trim())
    .filter(Boolean)
    .slice(0, 10);
}

function buildTopics(words) {
  const fallback = ["心理学", "电影", "旅行", "校园生活", "情绪成长", "生活方式"];
  const source = words.length ? words : fallback;
  return source.map((label, index) => ({
    label,
    value: Math.max(8, 26 - index * 3)
  }));
}

function renderTopics() {
  const topicList = $("#topicList");
  const wordCloud = $("#wordCloud");
  topicList.innerHTML = "";
  wordCloud.innerHTML = "";

  state.topics.forEach((topic, index) => {
    const item = document.createElement("li");
    item.textContent = `${topic.label} ${topic.value}%`;
    topicList.appendChild(item);

    const word = document.createElement("span");
    word.textContent = topic.label;
    word.style.fontSize = `${14 + Math.max(0, 5 - index) * 3}px`;
    word.style.color = palette[index % palette.length];
    wordCloud.appendChild(word);
  });
}

function getInterestSummary(words) {
  const hidden = words.includes("旅行") || words.includes("生活方式")
    ? "隐性兴趣推测：体验探索、情绪恢复、生活审美"
    : "隐性兴趣推测：心理理解、关系观察、审美体验";
  const stability = words.length >= 5 ? "高" : "中";
  return `兴趣稳定度：${stability} · ${hidden}`;
}

function bindSelfForm() {
  $("#selfForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.self = readSelfForm();
    updateSelfViews();
    drawAllCharts();
    showToast("自我认知内容已保存到人格名片反面。");
  });

  ["mbtiInput", "keywordsInput", "hobbiesInput", "socialInput", "wishInput", "bioInput"].forEach((id) => {
    $(`#${id}`).addEventListener("input", () => {
      state.self = readSelfForm();
      updateSelfViews();
    });
  });
}

function readSelfForm() {
  return {
    mbti: $("#mbtiInput").value,
    keywords: normalizeWords($("#keywordsInput").value).slice(0, 3),
    hobbies: $("#hobbiesInput").value.trim() || "暂未填写",
    social: $("#socialInput").value,
    wish: $("#wishInput").value.trim() || "希望别人自然地认识我。",
    bio: $("#bioInput").value.trim() || "这个人还在慢慢认识自己。"
  };
}

function updateSelfViews() {
  $("#selfMbtiPreview").textContent = state.self.mbti;
  $("#cardMbti").textContent = state.self.mbti;
  $("#cardBio").textContent = state.self.bio;
  $("#cardHobbies").textContent = state.self.hobbies;
  $("#cardWish").textContent = state.self.wish;
  $("#selfPreviewBio").textContent = `${state.self.bio} 社交风格：${state.self.social}`;

  renderTagContainer($("#selfPreviewTags"), state.self.keywords);
  renderTagContainer($("#cardKeywords"), state.self.keywords);
}

function renderTagContainer(container, tags) {
  container.innerHTML = "";
  (tags.length ? tags : ["未填写"]).forEach((tag) => {
    const span = document.createElement("span");
    span.textContent = tag;
    container.appendChild(span);
  });
}

function bindCardActions() {
  $("#flipCard").addEventListener("click", () => {
    $("#profileCard").classList.toggle("is-flipped");
  });

  $("#downloadCard").addEventListener("click", () => {
    const summary = [
      "MEMirror 人格镜像名片",
      "",
      "正面 · 行为中的我",
      $("#aiSummary").textContent.trim(),
      "",
      "反面 · 自我认知中的我",
      `MBTI：${state.self.mbti}`,
      `关键词：${state.self.keywords.join("、")}`,
      `兴趣：${state.self.hobbies}`,
      `自我介绍：${state.self.bio}`
    ].join("\n");
    const blob = new Blob([summary], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "MEMirror-personality-card.txt";
    link.click();
    URL.revokeObjectURL(url);
    showToast("人格卡片摘要已下载。");
  });

  $("#shareCard").addEventListener("click", async () => {
    const text = `我的 MEMirror 人格镜像：${$("#aiSummary").textContent.trim()} 自我关键词：${state.self.keywords.join("、")}。`;
    try {
      await navigator.clipboard.writeText(text);
      showToast("分享文案已复制。");
    } catch (error) {
      showToast("浏览器未允许复制，请手动复制页面中的名片摘要。");
    }
  });
}

function bindMatcher() {
  $$(".persona").forEach((button) => {
    button.addEventListener("click", () => {
      $$(".persona").forEach((item) => item.classList.remove("is-selected"));
      button.classList.add("is-selected");
      $("#friendKeywords").value = personaData[button.dataset.persona].text;
      applyMatch(personaData[button.dataset.persona]);
    });
  });

  $("#runMatch").addEventListener("click", () => {
    const friendWords = normalizeWords($("#friendKeywords").value);
    const selfWords = normalizeWords(`${state.self.hobbies}、${state.topics.map((topic) => topic.label).join("、")}`);
    const overlap = friendWords.filter((word) => selfWords.includes(word));
    const interest = Math.min(92, 46 + overlap.length * 9 + friendWords.length);
    const result = {
      interest,
      personality: 64 + (state.self.mbti.startsWith("I") ? 4 : 0),
      chat: 73 + Math.min(10, overlap.length * 2),
      common: overlap.length ? overlap.join("、") : "生活方式、观点交流、日常故事",
      complement: "你们可以通过共同兴趣建立安全感，再从差异里发现新的相处角度。",
      ice: buildIcebreakers(overlap),
      tip: "把匹配度当作开启对话的线索，而不是关系结果；真实互动仍然最重要。"
    };
    applyMatch(result);
    showToast("匹配度已根据当前名片和对方关键词重新计算。");
  });
}

function buildIcebreakers(overlap) {
  const base = overlap.length ? overlap.slice(0, 3) : ["最近喜欢的内容", "理想周末", "一次印象深刻的聊天"];
  return base.map((topic) => `关于${topic}的一件小事`).join("、");
}

function applyMatch(data) {
  $("#interestScore").textContent = `${data.interest}%`;
  $("#personalityScore").textContent = `${data.personality}%`;
  $("#chatScore").textContent = `${data.chat}%`;
  $("#commonInterests").textContent = data.common;
  $("#complementPoint").textContent = data.complement;
  $("#icebreakers").textContent = data.ice;
  $("#relationshipTip").textContent = data.tip;
}

function setupCanvas(canvas) {
  if (!canvas.dataset.baseWidth) {
    canvas.dataset.baseWidth = canvas.getAttribute("width") || "260";
    canvas.dataset.baseHeight = canvas.getAttribute("height") || "220";
  }
  const rect = canvas.getBoundingClientRect();
  const width = Math.round(rect.width || Number(canvas.dataset.baseWidth));
  const height = Math.round(rect.height || Number(canvas.dataset.baseHeight));
  const ratio = window.devicePixelRatio || 1;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width, height };
}

function drawPieChart(canvas, data) {
  if (!canvas) return;
  const { ctx, width, height } = setupCanvas(canvas);
  const radius = Math.min(width, height) / 2 - 14;
  const centerX = width / 2;
  const centerY = height / 2;
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let start = -Math.PI / 2;
  ctx.clearRect(0, 0, width, height);

  data.forEach((item, index) => {
    const slice = (item.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, start, start + slice);
    ctx.closePath();
    ctx.fillStyle = palette[index % palette.length];
    ctx.fill();
    start += slice;
  });

  ctx.beginPath();
  ctx.arc(centerX, centerY, radius * 0.55, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
  ctx.fill();
  ctx.fillStyle = "#182034";
  ctx.font = "800 16px system-ui";
  ctx.textAlign = "center";
  ctx.fillText("兴趣", centerX, centerY - 4);
  ctx.fillStyle = "#69728a";
  ctx.font = "12px system-ui";
  ctx.fillText("主题分布", centerX, centerY + 16);
}

function drawRadarChart(canvas, labels, values, color) {
  if (!canvas) return;
  const { ctx, width, height } = setupCanvas(canvas);
  const centerX = width / 2;
  const centerY = height / 2 + 6;
  const radius = Math.min(width, height) * 0.34;
  const count = labels.length;
  ctx.clearRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(97, 105, 130, 0.18)";
  ctx.fillStyle = "rgba(105, 114, 138, 0.72)";
  ctx.font = "12px system-ui";
  ctx.textAlign = "center";

  for (let level = 1; level <= 4; level += 1) {
    ctx.beginPath();
    labels.forEach((_, index) => {
      const point = radarPoint(centerX, centerY, (radius * level) / 4, index, count);
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.closePath();
    ctx.stroke();
  }

  labels.forEach((label, index) => {
    const edge = radarPoint(centerX, centerY, radius, index, count);
    const labelPoint = radarPoint(centerX, centerY, radius + 22, index, count);
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(edge.x, edge.y);
    ctx.stroke();
    ctx.fillText(label, labelPoint.x, labelPoint.y + 4);
  });

  ctx.beginPath();
  values.forEach((value, index) => {
    const point = radarPoint(centerX, centerY, radius * (value / 100), index, count);
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.closePath();
  ctx.fillStyle = `${color}33`;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.fill();
  ctx.stroke();

  values.forEach((value, index) => {
    const point = radarPoint(centerX, centerY, radius * (value / 100), index, count);
    ctx.beginPath();
    ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  });
}

function radarPoint(centerX, centerY, radius, index, count) {
  const angle = -Math.PI / 2 + (index / count) * Math.PI * 2;
  return {
    x: centerX + Math.cos(angle) * radius,
    y: centerY + Math.sin(angle) * radius
  };
}

function getSelfRadarValues() {
  const mbti = state.self.mbti;
  return [
    mbti.startsWith("I") ? 72 : 38,
    mbti.includes("N") ? 78 : 48,
    mbti.includes("F") ? 74 : 44,
    mbti.endsWith("J") ? 68 : 42
  ];
}

function drawAllCharts() {
  drawPieChart($("#interestPie"), state.topics);
  drawRadarChart($("#aiBigFiveRadar"), ["N", "E", "O", "A", "C"], [64, 58, 86, 76, 69], "#8158ff");
  drawRadarChart($("#aiMbtiRadar"), ["I", "N", "F", "J"], [62, 82, 74, 67], "#24c6c8");
  drawRadarChart($("#selfBigFiveRadar"), ["N", "E", "O", "A", "C"], [70, 42, 80, 72, 76], "#ff8aae");
  drawRadarChart($("#selfMbtiRadar"), ["I", "N", "F", "J"], getSelfRadarValues(), "#ffbd59");
}

function initialize() {
  bindNavigation();
  bindChat();
  bindInterest();
  bindSelfForm();
  bindCardActions();
  bindMatcher();
  renderTopics();
  updateSelfViews();
  drawAllCharts();
  window.addEventListener("resize", drawAllCharts);
}

document.addEventListener("DOMContentLoaded", initialize);
