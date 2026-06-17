import { FormEvent, KeyboardEvent, useEffect, useMemo, useState } from "react";

type RoutePath = "/" | "/collect" | "/self" | "/mirror" | "/resonate";
type MessageRole = "ai" | "user";
type BigFiveKey = "神经质" | "外倾性" | "开放性" | "宜人性" | "尽责性";

type ChatMessage = {
  role: MessageRole;
  content: string;
};

type InterestItem = {
  label: string;
  value: number;
};

type SelfProfile = {
  mbti: string;
  bigFive: Record<BigFiveKey, number>;
  keywords: string[];
  hobbies: string[];
  socialStyle: number;
  intro: string;
};

type MirrorStore = {
  messages: ChatMessage[];
  interests: InterestItem[];
  importedPlatforms: string[];
  self: SelfProfile;
};

type SpeechResult = ArrayLike<ArrayLike<{ transcript: string }>>;

type BrowserSpeechRecognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: SpeechResult }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

type BrowserSpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

declare global {
  interface Window {
    SpeechRecognition?: BrowserSpeechRecognitionConstructor;
    webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
  }
}

const routes: { path: RoutePath; label: string }[] = [
  { path: "/collect", label: "镜像采集" },
  { path: "/self", label: "自我画像" },
  { path: "/mirror", label: "双面对照" },
  { path: "/resonate", label: "人格共鸣" },
];

const bigFiveKeys: BigFiveKey[] = ["神经质", "外倾性", "开放性", "宜人性", "尽责性"];

const defaultStore: MirrorStore = {
  messages: [
    {
      role: "ai",
      content:
        "你好，我是小ME。你可以像和朋友聊天一样，说说最近的生活、心情，或任何你正在思考的事。",
    },
  ],
  interests: [
    { label: "心理学", value: 32 },
    { label: "旅行", value: 18 },
    { label: "电影", value: 15 },
    { label: "自我成长", value: 14 },
    { label: "校园生活", value: 11 },
    { label: "音乐", value: 10 },
  ],
  importedPlatforms: [],
  self: {
    mbti: "INFJ",
    bigFive: {
      神经质: 46,
      外倾性: 42,
      开放性: 78,
      宜人性: 70,
      尽责性: 62,
    },
    keywords: ["理性", "敏感", "慢热"],
    hobbies: ["阅读", "电影", "散步"],
    socialStyle: 4,
    intro: "喜欢观察生活，也在学习更坦然地表达自己。",
  },
};

const platformSamples: Record<string, InterestItem[]> = {
  小红书: [
    { label: "自我成长", value: 26 },
    { label: "穿搭审美", value: 17 },
    { label: "心理学", value: 23 },
    { label: "旅行", value: 16 },
    { label: "生活方式", value: 18 },
  ],
  抖音: [
    { label: "电影", value: 22 },
    { label: "音乐", value: 20 },
    { label: "轻松娱乐", value: 24 },
    { label: "校园生活", value: 16 },
    { label: "旅行", value: 18 },
  ],
  B站: [
    { label: "知识学习", value: 24 },
    { label: "心理学", value: 21 },
    { label: "电影", value: 18 },
    { label: "科技", value: 15 },
    { label: "自我成长", value: 22 },
  ],
};

const gentleReplies = [
  "我听见你在认真感受这件事。对你来说，这里面更明显的是期待，还是一点点不确定？",
  "这听起来像是一个需要慢慢梳理的状态。你通常会先自己消化，还是找信任的人聊一聊？",
  "你描述得很细腻，也很真实。也许可以说说，最近让你最有能量的一件小事是什么？",
  "我感觉你很在意事情背后的意义。面对选择时，你更相信理性分析，还是身体里的直觉？",
];

function useLocalMirrorStore() {
  const [store, setStore] = useState<MirrorStore>(() => {
    try {
      const saved = localStorage.getItem("memirror-store");
      return saved ? { ...defaultStore, ...JSON.parse(saved) } : defaultStore;
    } catch {
      return defaultStore;
    }
  });

  useEffect(() => {
    localStorage.setItem("memirror-store", JSON.stringify(store));
  }, [store]);

  return [store, setStore] as const;
}

function useRoute() {
  const getRoute = (): RoutePath => {
    const path = window.location.pathname as RoutePath;
    return ["/", ...routes.map((route) => route.path)].includes(path) ? path : "/";
  };

  const [route, setRoute] = useState<RoutePath>(getRoute);

  useEffect(() => {
    const onPopState = () => setRoute(getRoute());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = (path: RoutePath) => {
    window.history.pushState({}, "", path);
    setRoute(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return { route, navigate };
}

function App() {
  const { route, navigate } = useRoute();
  const [store, setStore] = useLocalMirrorStore();
  const aiProfile = useMemo(
    () => deriveAiProfile(store.messages, store.interests),
    [store.messages, store.interests],
  );

  const updateStore = (patch: Partial<MirrorStore>) => {
    setStore((current) => ({ ...current, ...patch }));
  };

  return (
    <div className="app-shell">
      <Header route={route} navigate={navigate} />
      <main className="page-frame">
        {route === "/" && <HomePage navigate={navigate} />}
        {route === "/collect" && <CollectPage store={store} updateStore={updateStore} />}
        {route === "/self" && <SelfPage store={store} updateStore={updateStore} navigate={navigate} />}
        {route === "/mirror" && <MirrorPage store={store} aiProfile={aiProfile} />}
        {route === "/resonate" && <ResonatePage store={store} aiProfile={aiProfile} />}
      </main>
      <Footer />
    </div>
  );
}

function Header({
  route,
  navigate,
}: {
  route: RoutePath;
  navigate: (path: RoutePath) => void;
}) {
  return (
    <header className="site-header">
      <button className="logo-link" onClick={() => navigate("/")} aria-label="返回首页">
        <span className="logo-mark">ME</span>
        <span>MEMirror</span>
      </button>
      <nav className="top-nav" aria-label="主导航">
        {routes.map((item) => (
          <button
            key={item.path}
            className={route === item.path ? "nav-link active" : "nav-link"}
            onClick={() => navigate(item.path)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  );
}

function HomePage({ navigate }: { navigate: (path: RoutePath) => void }) {
  return (
    <section className="fade-in">
      <div className="hero">
        <div className="ambient-orb orb-one" />
        <div className="ambient-orb orb-two" />
        <p className="eyebrow">人格镜像 · 安静地靠近自己</p>
        <h1>看见两个你</h1>
        <p className="hero-copy">
          MEMirror 通过聊天与兴趣数据，生成你的双面人格画像。一面是行为中的你，一面是你以为的你。
        </p>
        <button className="primary-button" onClick={() => navigate("/collect")}>
          开始探索
        </button>
      </div>

      <div className="feature-grid">
        <FeatureCard
          icon="💬"
          title="AI自然聊天"
          copy="像朋友一样聊天，AI观察你的表达节奏、情绪线索与关注主题。"
        />
        <FeatureCard
          icon="📊"
          title="兴趣分析"
          copy="导入浏览数据后，只抽取主题标签，生成柔和的兴趣图谱。"
        />
        <FeatureCard
          icon="🔄"
          title="双面对照"
          copy="翻转人格卡片，看见自我认知与行为线索之间的微妙差距。"
        />
      </div>
    </section>
  );
}

function FeatureCard({ icon, title, copy }: { icon: string; title: string; copy: string }) {
  return (
    <article className="soft-card feature-card">
      <span className="feature-icon" aria-hidden="true">
        {icon}
      </span>
      <h3>{title}</h3>
      <p>{copy}</p>
    </article>
  );
}

function CollectPage({
  store,
  updateStore,
}: {
  store: MirrorStore;
  updateStore: (patch: Partial<MirrorStore>) => void;
}) {
  const [draft, setDraft] = useState("");
  const [isListening, setIsListening] = useState(false);

  const sendMessage = (event?: FormEvent) => {
    event?.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;

    const reply = gentleReplies[store.messages.filter((message) => message.role === "user").length % gentleReplies.length];
    updateStore({
      messages: [
        ...store.messages,
        { role: "user", content: trimmed },
        { role: "ai", content: reply },
      ],
    });
    setDraft("");
  };

  const startVoiceInput = () => {
    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Recognition) {
      setDraft((current) => `${current}${current ? " " : ""}我最近在思考自己真正喜欢什么。`);
      return;
    }

    const recognition = new Recognition();
    recognition.lang = "zh-CN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) setDraft((current) => `${current}${current ? " " : ""}${transcript}`);
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    setIsListening(true);
    recognition.start();
  };

  const importInterestData = (platform: string, file?: File) => {
    const applySample = (items: InterestItem[]) => {
      updateStore({
        importedPlatforms: Array.from(new Set([...store.importedPlatforms, platform])),
        interests: normalizeInterests([...store.interests, ...items]),
      });
    };

    if (!file || !file.name.endsWith(".csv")) {
      applySample(platformSamples[platform]);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "");
      const parsed = parseInterestCsv(text);
      applySample(parsed.length > 0 ? parsed : platformSamples[platform]);
    };
    reader.readAsText(file);
  };

  return (
    <section className="fade-in">
      <PageIntro
        eyebrow="镜像采集 · 行为中的你"
        title="和小ME聊一会儿，也让兴趣数据补充线索"
        copy="你可以只聊天、只导入数据，或两者都尝试。这里不会要求你完成任何测试。"
      />

      <div className="collect-layout">
        <article className="soft-card chat-panel">
          <div className="chat-header">
            <div className="ai-avatar" aria-hidden="true">
              ◐
            </div>
            <div>
              <h2>小ME</h2>
              <p>温柔观察，不急着定义你</p>
            </div>
          </div>

          <div className="chat-window" aria-live="polite">
            {store.messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={`message-row ${message.role}`}>
                <div className="message-bubble">{message.content}</div>
              </div>
            ))}
          </div>

          <form className="chat-input-row" onSubmit={sendMessage}>
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="和小ME聊聊你的生活、心情或想法..."
              aria-label="聊天输入"
            />
            <button type="button" className={isListening ? "icon-button active" : "icon-button"} onClick={startVoiceInput}>
              🎙
            </button>
            <button type="submit" className="send-button" aria-label="发送消息">
              ➜
            </button>
          </form>
          <p className="microcopy">小ME会根据聊天内容分析你的人格倾向，这不是诊断，只是一种观察。</p>
        </article>

        <aside className="interest-column">
          <article className="soft-card">
            <div className="section-heading">
              <p className="eyebrow">兴趣数据导入</p>
              <h2>系统只分析主题标签</h2>
              <p>导入你的社交浏览记录，帮助AI更了解你的兴趣偏好。不会查看或展示具体内容。</p>
            </div>

            <div className="platform-grid">
              {Object.keys(platformSamples).map((platform) => (
                <label key={platform} className="platform-card">
                  <span>{platform}</span>
                  <small>上传 .xlsx / .csv 或关联账号占位</small>
                  <input
                    type="file"
                    accept=".csv,.xlsx"
                    onChange={(event) => importInterestData(platform, event.target.files?.[0])}
                  />
                </label>
              ))}
            </div>

            <div className="privacy-card">
              <p>✅ 系统只分析主题分类，不展示具体浏览内容</p>
              <p>✅ 你可以随时删除已上传数据</p>
              <p>✅ 数据不会公开给其他用户</p>
            </div>
          </article>

          <article className="soft-card preview-card">
            <div className="section-heading">
              <p className="eyebrow">兴趣分布预览</p>
              <h2>{store.importedPlatforms.length ? "已形成新的主题线索" : "示例兴趣图谱"}</h2>
            </div>
            <div className="chart-row">
              <PieChart items={store.interests} />
              <WordCloud items={store.interests} />
            </div>
            <InterestList items={store.interests} />
            <p className="insight-note">你似乎对自我成长、情绪理解与体验型内容有较高关注。</p>
          </article>
        </aside>
      </div>
    </section>
  );
}

function SelfPage({
  store,
  updateStore,
  navigate,
}: {
  store: MirrorStore;
  updateStore: (patch: Partial<MirrorStore>) => void;
  navigate: (path: RoutePath) => void;
}) {
  const [profile, setProfile] = useState<SelfProfile>(store.self);
  const completed = [
    profile.mbti,
    profile.bigFive && Object.values(profile.bigFive).some((value) => value !== 50),
    profile.keywords.some(Boolean),
    profile.hobbies.length > 0,
    profile.socialStyle,
    profile.intro,
  ].filter(Boolean).length;

  const updateProfile = (patch: Partial<SelfProfile>) => setProfile((current) => ({ ...current, ...patch }));

  const saveProfile = () => {
    updateStore({ self: profile });
    navigate("/mirror");
  };

  return (
    <section className="fade-in">
      <PageIntro
        eyebrow="自我画像 · 你眼中的你"
        title="画一幅自画像"
        copy="这里没有标准答案，按照你对自己的理解来填写就好。所有内容都可以跳过。"
      />

      <div className="progress-card">
        <span>已填写 {completed}/6 项</span>
        <div className="progress-track">
          <div style={{ width: `${(completed / 6) * 100}%` }} />
        </div>
      </div>

      <div className="form-grid">
        <article className="soft-card form-card">
          <h2>还没有你的MBTI？</h2>
          <p>试试快速测试，也可以直接填写你熟悉的类型。</p>
          <div className="inline-control">
            <input
              value={profile.mbti}
              onChange={(event) => updateProfile({ mbti: event.target.value.toUpperCase().slice(0, 4) })}
              placeholder="例如 INFJ"
            />
            <button type="button" className="secondary-button" onClick={() => updateProfile({ mbti: "INFP" })}>
              开始测试
            </button>
          </div>
        </article>

        <article className="soft-card form-card">
          <h2>大五人格测试</h2>
          <p>拖动滑杆，记录你对五维倾向的直觉感受。</p>
          {bigFiveKeys.map((key) => (
            <label key={key} className="range-row">
              <span>{key}</span>
              <input
                type="range"
                min="0"
                max="100"
                value={profile.bigFive[key]}
                onChange={(event) =>
                  updateProfile({
                    bigFive: { ...profile.bigFive, [key]: Number(event.target.value) },
                  })
                }
              />
              <b>{profile.bigFive[key]}</b>
            </label>
          ))}
        </article>

        <article className="soft-card form-card">
          <h2>用三个词形容你自己</h2>
          <div className="keyword-row">
            {[0, 1, 2].map((index) => (
              <input
                key={index}
                value={profile.keywords[index] ?? ""}
                onChange={(event) => {
                  const keywords = [...profile.keywords];
                  keywords[index] = event.target.value;
                  updateProfile({ keywords });
                }}
                placeholder={`关键词${index + 1}`}
              />
            ))}
          </div>
        </article>

        <article className="soft-card form-card">
          <h2>你的兴趣爱好</h2>
          <TagInput
            tags={profile.hobbies}
            setTags={(hobbies) => updateProfile({ hobbies })}
            placeholder="输入你的兴趣，按回车添加"
          />
        </article>

        <article className="soft-card form-card">
          <h2>你认为自己的社交风格</h2>
          <label className="social-slider">
            <span>内向</span>
            <input
              type="range"
              min="1"
              max="7"
              value={profile.socialStyle}
              onChange={(event) => updateProfile({ socialStyle: Number(event.target.value) })}
            />
            <span>外向</span>
          </label>
          <p className="microcopy">当前选择：{profile.socialStyle}/7，偏向{profile.socialStyle >= 5 ? "主动表达" : profile.socialStyle <= 3 ? "安静观察" : "平衡切换"}。</p>
        </article>

        <article className="soft-card form-card">
          <h2>你的自我介绍</h2>
          <textarea
            value={profile.intro}
            maxLength={50}
            onChange={(event) => updateProfile({ intro: event.target.value })}
            placeholder="用一段话简单介绍你自己"
          />
          <p className="microcopy">{profile.intro.length}/50 字</p>
        </article>
      </div>

      <div className="sticky-action">
        <button className="primary-button" onClick={saveProfile}>
          保存我的自画像
        </button>
      </div>
    </section>
  );
}

function MirrorPage({ store, aiProfile }: { store: MirrorStore; aiProfile: ReturnType<typeof deriveAiProfile> }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <section className="fade-in">
      <PageIntro
        eyebrow="双面对照 · 翻转与对比"
        title="同一张卡片里的两个面向"
        copy="一面来自行为线索，一面来自你的自述。它们不是对错关系，只是在不同场景中照见你。"
      />

      <div className="mirror-stage">
        <button
          className={flipped ? "mirror-card flipped" : "mirror-card"}
          onClick={() => setFlipped((current) => !current)}
          aria-label="点击翻转人格卡片"
        >
          <div className="mirror-face mirror-front">
            <CardTopper label="行为中的我 · AI观察" hint="点击翻到另一面 ↻" />
            <h2>{aiProfile.summary}</h2>
            <TagRow tags={aiProfile.tags} />
            <div className="dual-chart-grid">
              <RadarChart title="MBTI倾向推测" axes={aiProfile.mbtiAxes} />
              <RadarChart title="大五人格推测" axes={recordToAxes(aiProfile.bigFive)} />
            </div>
            <div className="mini-interest">
              <PieChart items={store.interests.slice(0, 5)} compact />
              <WordCloud items={store.interests.slice(0, 5)} compact />
            </div>
            <p className="microcopy">基于你的聊天内容和兴趣数据生成</p>
          </div>

          <div className="mirror-face mirror-back">
            <CardTopper label="自我认知中的我 · 你的自述" hint="点击翻到另一面 ↻" />
            <h2>{store.self.intro || "你还没有写下自我介绍，也可以先从几个词开始。"}</h2>
            <TagRow tags={store.self.keywords.filter(Boolean)} />
            <div className="dual-chart-grid">
              <RadarChart title={`用户自填MBTI ${store.self.mbti || "未填写"}`} axes={mbtiToAxes(store.self.mbti)} />
              <RadarChart title="用户自填大五人格" axes={recordToAxes(store.self.bigFive)} />
            </div>
            <TagRow tags={store.self.hobbies} subtle />
            <p className="microcopy">基于你填写的自我画像生成</p>
          </div>
        </button>

        <div className="card-actions">
          <button className="secondary-button" onClick={() => downloadCard(aiProfile, store.self)}>
            下载卡片
          </button>
          <button className="secondary-button" onClick={shareCard}>
            分享卡片
          </button>
        </div>
      </div>

      <section className="report-section">
        <h2>自我认知差距分析报告</h2>
        <div className="report-grid">
          <ReportCard
            title="MBTI差距分析"
            ai="表达中更偏向情感导向与意义探索"
            self={`你填写的是 ${store.self.mbti || "暂未填写"}`}
            copy={`你认为自己是${store.self.mbti || "一个仍在探索类型的人"}，但AI观察到你在表达中更偏向情感导向（F）与直觉联想（N）。这可能说明你在不同场景中动用了不同的认知功能。`}
          />
          <ReportCard
            title="性格关键词差距"
            ai={aiProfile.tags.join("、")}
            self={store.self.keywords.filter(Boolean).join("、") || "暂未填写"}
            copy={`你形容自己“${store.self.keywords.filter(Boolean)[0] || "还在寻找关键词"}”，但AI注意到你的表达中包含较多情绪与关系线索。这不代表你不真实，而说明你在表达时愿意展现更细腻的面向。`}
          />
          <ReportCard
            title="兴趣差距分析"
            ai={store.interests.slice(0, 3).map((item) => item.label).join("、")}
            self={store.self.hobbies.slice(0, 3).join("、") || "暂未填写"}
            copy="你填写的兴趣可能更接近你认同的身份，而浏览线索也会呈现放松状态下的偏好。两者共同组成了更完整的你。"
          />
          <ReportCard
            title="关系建议"
            ai="愿意表达，也需要安全感"
            self="希望被理解，同时保留自己的节奏"
            copy="你以为的自己和你表现出来的自己，不是对错的关系，而是不同场景中的不同面向。认识这种差异，本身就是一种自我觉察。"
          />
        </div>
      </section>
    </section>
  );
}

function ResonatePage({
  store,
  aiProfile,
}: {
  store: MirrorStore;
  aiProfile: ReturnType<typeof deriveAiProfile>;
}) {
  const sharedTags = store.interests.slice(0, 4).map((item) => item.label);
  const expressive = store.self.socialStyle >= 5;

  return (
    <section className="fade-in">
      <PageIntro
        eyebrow="人格共鸣 · 频率相近的人"
        title="人格共鸣"
        copy="找到与你兴趣相投、人格互补的人，开启更深度的认识。它不是交友匹配，而是帮助你发现可以深聊的入口。"
      />

      <div className="resonate-actions soft-card">
        <button className="secondary-button">上传或选择另一个人格名片</button>
        <button className="primary-button" onClick={copyMatchLink}>
          生成匹配链接
        </button>
      </div>

      <div className="match-layout">
        <article className="soft-card match-card">
          <p className="eyebrow">匹配结果</p>
          <div className="match-score">72%</div>
          <p>兴趣重合度</p>
          <TagRow tags={sharedTags} />
          <div className="metric-list">
            <Metric label="性格互补度" value={64} />
            <Metric label="聊天风格匹配度" value={81} />
            <Metric label="深度对话潜力" value={76} />
          </div>
        </article>

        <article className="soft-card">
          <div className="section-heading">
            <p className="eyebrow">推荐破冰话题</p>
            <h2>从轻轻的一问开始</h2>
          </div>
          <ul className="topic-list">
            {[
              "最近看过的一部电影",
              "理想中的旅行方式",
              "对MBTI的看法",
              "最近在思考的一个问题",
              `${aiProfile.tags[0]}在生活里通常是什么样子`,
            ].map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ul>
          <div className="advice-card">
            你们在兴趣上有较高的重合度，同时性格上存在一定互补。
            {expressive ? "你更偏表达，对方可能更偏倾听，" : "你更偏倾听，对方可能更偏表达，"}
            这种组合适合慢慢展开深度对话。
          </div>
        </article>
      </div>

      <article className="soft-card demo-card">
        <p className="eyebrow">未匹配时的示例</p>
        <h2>人格共鸣不是评分，而是寻找更容易开始理解彼此的线索。</h2>
      </article>
    </section>
  );
}

function PageIntro({ eyebrow, title, copy }: { eyebrow: string; title: string; copy: string }) {
  return (
    <div className="page-intro">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{copy}</p>
    </div>
  );
}

function CardTopper({ label, hint }: { label: string; hint: string }) {
  return (
    <div className="card-topper">
      <span>{label}</span>
      <small>{hint}</small>
    </div>
  );
}

function TagInput({
  tags,
  setTags,
  placeholder,
}: {
  tags: string[];
  setTags: (tags: string[]) => void;
  placeholder: string;
}) {
  const [value, setValue] = useState("");

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const trimmed = value.trim();
    if (trimmed && !tags.includes(trimmed)) setTags([...tags, trimmed]);
    setValue("");
  };

  return (
    <div className="tag-input">
      <TagRow tags={tags} subtle />
      <input value={value} onChange={(event) => setValue(event.target.value)} onKeyDown={onKeyDown} placeholder={placeholder} />
    </div>
  );
}

function TagRow({ tags, subtle = false }: { tags: string[]; subtle?: boolean }) {
  if (tags.length === 0) return <p className="microcopy">还没有记录标签，可以稍后补充。</p>;
  return (
    <div className={subtle ? "tag-row subtle" : "tag-row"}>
      {tags.map((tag) => (
        <span key={tag}>{tag}</span>
      ))}
    </div>
  );
}

function RadarChart({ title, axes }: { title: string; axes: { label: string; value: number }[] }) {
  const size = 210;
  const center = size / 2;
  const radius = 72;
  const points = axes
    .map((axis, index) => {
      const angle = (Math.PI * 2 * index) / axes.length - Math.PI / 2;
      const distance = radius * (axis.value / 100);
      return `${center + Math.cos(angle) * distance},${center + Math.sin(angle) * distance}`;
    })
    .join(" ");

  const rings = [0.33, 0.66, 1].map((scale) =>
    axes
      .map((_, index) => {
        const angle = (Math.PI * 2 * index) / axes.length - Math.PI / 2;
        return `${center + Math.cos(angle) * radius * scale},${center + Math.sin(angle) * radius * scale}`;
      })
      .join(" "),
  );

  return (
    <div className="radar-card">
      <h3>{title}</h3>
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={title}>
        {rings.map((ring) => (
          <polygon key={ring} points={ring} className="radar-ring" />
        ))}
        {axes.map((axis, index) => {
          const angle = (Math.PI * 2 * index) / axes.length - Math.PI / 2;
          const x = center + Math.cos(angle) * (radius + 24);
          const y = center + Math.sin(angle) * (radius + 24);
          return (
            <g key={axis.label}>
              <line x1={center} y1={center} x2={center + Math.cos(angle) * radius} y2={center + Math.sin(angle) * radius} />
              <text x={x} y={y} textAnchor="middle" dominantBaseline="middle">
                {axis.label}
              </text>
            </g>
          );
        })}
        <polygon points={points} className="radar-area" />
      </svg>
    </div>
  );
}

function PieChart({ items, compact = false }: { items: InterestItem[]; compact?: boolean }) {
  const colors = ["#8B7E74", "#D4C5B2", "#A9B8C6", "#C7B7A3", "#E8DDD0", "#9AA58F"];
  const total = items.reduce((sum, item) => sum + item.value, 0) || 1;
  let cursor = 0;
  const gradient = items
    .map((item, index) => {
      const start = cursor;
      cursor += (item.value / total) * 100;
      return `${colors[index % colors.length]} ${start}% ${cursor}%`;
    })
    .join(", ");

  return (
    <div className={compact ? "pie compact" : "pie"} style={{ background: `conic-gradient(${gradient})` }}>
      <span>{items[0]?.label ?? "兴趣"}</span>
    </div>
  );
}

function WordCloud({ items, compact = false }: { items: InterestItem[]; compact?: boolean }) {
  return (
    <div className={compact ? "word-cloud compact" : "word-cloud"}>
      {items.slice(0, compact ? 5 : 8).map((item) => (
        <span key={item.label} style={{ fontSize: `${Math.max(0.8, item.value / 18)}rem` }}>
          {item.label}
        </span>
      ))}
    </div>
  );
}

function InterestList({ items }: { items: InterestItem[] }) {
  const total = items.reduce((sum, item) => sum + item.value, 0) || 1;
  return (
    <div className="interest-list">
      {items.slice(0, 5).map((item) => (
        <div key={item.label}>
          <span>{item.label}</span>
          <b>{Math.round((item.value / total) * 100)}%</b>
        </div>
      ))}
    </div>
  );
}

function ReportCard({
  title,
  ai,
  self,
  copy,
}: {
  title: string;
  ai: string;
  self: string;
  copy: string;
}) {
  return (
    <article className="soft-card report-card">
      <h3>{title}</h3>
      <div className="compare-row">
        <div>
          <span>AI观察</span>
          <p>{ai}</p>
        </div>
        <div>
          <span>你的自述</span>
          <p>{self}</p>
        </div>
      </div>
      <p>{copy}</p>
    </article>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="metric">
      <div>
        <span>{label}</span>
        <b>{value}%</b>
      </div>
      <div className="metric-track">
        <span style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      AI分析不是医学诊断，也不是绝对人格结论，而是一种基于行为线索的自我探索工具。
    </footer>
  );
}

function deriveAiProfile(messages: ChatMessage[], interests: InterestItem[]) {
  const userText = messages
    .filter((message) => message.role === "user")
    .map((message) => message.content)
    .join(" ");
  const emotional = /焦虑|心情|害怕|担心|开心|难过|喜欢|感受/.test(userText);
  const curious = /为什么|未来|想|意义|选择|学习|探索/.test(userText);
  const expressiveScore = Math.min(88, 48 + messages.filter((message) => message.role === "user").length * 8);
  const openScore = curious ? 86 : 74;

  return {
    summary: emotional ? "你是一个表达细腻、对内在感受敏锐的人" : "你是一个善于观察、对自我成长保持好奇的人",
    tags: [
      expressiveScore > 60 ? "表达欲强" : "慢热观察",
      emotional ? "情绪敏感" : "稳定温和",
      curious ? "好奇心重" : "节奏平和",
      "重视意义",
      "需要安全感",
    ],
    mbtiAxes: [
      { label: "E", value: expressiveScore },
      { label: "N", value: openScore },
      { label: "F", value: emotional ? 82 : 66 },
      { label: "J", value: 58 },
    ],
    bigFive: {
      神经质: emotional ? 62 : 44,
      外倾性: expressiveScore,
      开放性: openScore,
      宜人性: 76,
      尽责性: 60,
    } satisfies Record<BigFiveKey, number>,
    topInterest: interests[0]?.label ?? "自我探索",
  };
}

function normalizeInterests(items: InterestItem[]) {
  const map = new Map<string, number>();
  items.forEach((item) => map.set(item.label, (map.get(item.label) ?? 0) + item.value));
  return Array.from(map.entries())
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);
}

function parseInterestCsv(text: string) {
  const counts = new Map<string, number>();
  text
    .split(/\n|,|;|\t/)
    .map((token) => token.trim())
    .filter(Boolean)
    .forEach((token) => counts.set(token, (counts.get(token) ?? 0) + 1));

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([label, value]) => ({ label, value: value * 10 }));
}

function recordToAxes(record: Record<string, number>) {
  return Object.entries(record).map(([label, value]) => ({ label, value }));
}

function mbtiToAxes(mbti: string) {
  const normalized = mbti.toUpperCase();
  return [
    { label: normalized.includes("E") ? "E" : "I", value: normalized.includes("E") ? 70 : 42 },
    { label: normalized.includes("S") ? "S" : "N", value: normalized.includes("S") ? 58 : 76 },
    { label: normalized.includes("T") ? "T" : "F", value: normalized.includes("T") ? 68 : 72 },
    { label: normalized.includes("J") ? "J" : "P", value: normalized.includes("J") ? 64 : 56 },
  ];
}

function downloadCard(aiProfile: ReturnType<typeof deriveAiProfile>, self: SelfProfile) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 800;
  const context = canvas.getContext("2d");
  if (!context) return;

  context.fillStyle = "#F5F0E8";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#E8DDD0";
  roundRect(context, 80, 80, 1040, 640, 48);
  context.fill();
  context.fillStyle = "#5A6B7C";
  context.font = "bold 56px sans-serif";
  context.fillText("MEMirror 人格镜像", 140, 180);
  context.font = "36px sans-serif";
  context.fillText(aiProfile.summary, 140, 270);
  context.font = "28px sans-serif";
  context.fillText(`AI观察：${aiProfile.tags.slice(0, 4).join(" / ")}`, 140, 350);
  context.fillText(`你的自述：${self.keywords.filter(Boolean).join(" / ") || "仍在探索"}`, 140, 420);
  context.fillText("两个面向都是真实的你。", 140, 520);

  const link = document.createElement("a");
  link.download = "memirror-card.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function roundRect(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function shareCard() {
  navigator.clipboard?.writeText(`${window.location.origin}/mirror`).catch(() => undefined);
}

function copyMatchLink() {
  navigator.clipboard?.writeText(`${window.location.origin}/resonate?match=demo`).catch(() => undefined);
}

export default App;
