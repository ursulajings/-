"use client";

import Link from "next/link";
import {
  ArrowLeftRight,
  Brain,
  FileUp,
  HeartHandshake,
  Loader2,
  MessageCircleHeart,
  RefreshCw,
  Sparkles,
  Upload,
  WandSparkles
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import ErrorAlert from "@/components/ErrorAlert";
import GlassCard from "@/components/GlassCard";
import MatchEmptyState from "@/components/MatchEmptyState";
import MatchMetricCard from "@/components/MatchMetricCard";
import ProfileMatchCard from "@/components/ProfileMatchCard";
import XiaoMeAvatar from "@/components/XiaoMeAvatar";
import {
  DEFAULT_SELF_PROFILE,
  FALLBACK_AI_PROFILE,
  FALLBACK_INTEREST_ANALYSIS,
  STORAGE_KEYS
} from "@/lib/constants";
import { buildMirrorCard, getLocalValue, setLocalValue } from "@/lib/storage";
import type { MatchProfile, MatchResult, MirrorCardProfile } from "@/lib/types";

const exampleProfile: MatchProfile = {
  name: "示例用户",
  aiProfile: {
    ...FALLBACK_AI_PROFILE,
    observedTags: ["温和倾听", "行动计划", "稳定陪伴", "情绪成长"],
    communicationStyle: "表达节奏平稳，偏向先倾听再回应",
    socialStyle: "喜欢轻松、稳定、可持续的交流"
  },
  selfProfile: {
    ...DEFAULT_SELF_PROFILE,
    mbti: "ENFJ",
    selfTags: ["温暖", "行动派", "喜欢计划"],
    selfInterests: ["心理学", "电影", "旅行", "咖啡", "徒步"]
  },
  interestAnalysis: {
    ...FALLBACK_INTEREST_ANALYSIS,
    keywords: ["心理学", "电影", "旅行", "情绪成长", "咖啡", "徒步", "效率"]
  },
  generatedAt: new Date().toISOString()
};

function unique(values: string[]) {
  return Array.from(new Set(values.map((item) => item.trim()).filter(Boolean)));
}

function getProfileInterests(profile: MatchProfile | MirrorCardProfile) {
  return unique([
    ...(profile.selfProfile?.selfInterests ?? []),
    ...(profile.interestAnalysis?.keywords ?? []),
    ...(profile.interestAnalysis?.interestCategories.map((item) => item.name) ?? [])
  ]);
}

function getMbti(profile: MatchProfile | MirrorCardProfile) {
  return profile.selfProfile?.mbti || profile.aiProfile?.mbtiPrediction.type || "未生成";
}

export default function MatchDashboard() {
  const [myProfile, setMyProfile] = useState<MirrorCardProfile | null>(null);
  const [otherText, setOtherText] = useState("");
  const [otherProfile, setOtherProfile] = useState<MatchProfile | null>(null);
  const [result, setResult] = useState<MatchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = buildMirrorCard();
    setMyProfile(card);
    setResult(getLocalValue<MatchResult | null>(STORAGE_KEYS.matchResult, null));
  }, []);

  const readyProfile = useMemo<MatchProfile>(() => {
    return {
      name: "我的画像",
      aiProfile: myProfile?.aiProfile ?? FALLBACK_AI_PROFILE,
      selfProfile: myProfile?.selfProfile ?? DEFAULT_SELF_PROFILE,
      interestAnalysis: myProfile?.interestAnalysis ?? FALLBACK_INTEREST_ANALYSIS,
      generatedAt: myProfile?.generatedAt ?? new Date().toISOString()
    };
  }, [myProfile]);

  const myInterests = useMemo(() => getProfileInterests(readyProfile), [readyProfile]);
  const otherInterests = useMemo(
    () => (otherProfile ? getProfileInterests(otherProfile) : []),
    [otherProfile]
  );
  const myHasLocalProfile = Boolean(
    myProfile?.aiProfile || myProfile?.selfProfile || myProfile?.interestAnalysis
  );

  const refreshLocalProfile = () => {
    const card = buildMirrorCard();
    setMyProfile(card);
    setError("");
  };

  const parseOther = () => {
    try {
      if (!otherText.trim()) {
        throw new Error("请先粘贴对方 Mirror Card JSON。");
      }
      const parsed = JSON.parse(otherText) as MatchProfile;
      if (!parsed.aiProfile && !parsed.selfProfile && !parsed.interestAnalysis) {
        throw new Error("JSON 中没有可识别的人格画像字段");
      }
      setOtherProfile(parsed);
      setError("");
    } catch (event) {
      setError(event instanceof Error ? event.message : "无法解析 JSON");
    }
  };

  const readFile = async (file: File) => {
    if (!/\.json$/i.test(file.name)) {
      setError("请上传 .json 格式的对方画像文件。");
      return;
    }
    const text = await file.text();
    setOtherText(text);
    try {
      setOtherProfile(JSON.parse(text) as MatchProfile);
      setError("");
    } catch {
      setError("文件已读取，但 JSON 解析失败");
    }
  };

  const startMatch = async () => {
    if (!otherProfile) {
      setError("请先载入对方画像，或点击“使用示例画像”。");
      return;
    }
    const profileB = otherProfile;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/match-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileA: readyProfile, profileB })
      });
      const data = (await response.json()) as MatchResult & { error?: string };
      if (!response.ok) throw new Error(data.error || "匹配失败");
      setResult(data);
      setLocalValue(STORAGE_KEYS.matchResult, data);
      if (data.error) setError(`已使用本地算法结果：${data.error}`);
      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    } catch (event) {
      setError(event instanceof Error ? event.message : "匹配失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-12">
      <section className="space-y-6 py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-mirror-mist">Profile Input</p>
            <h2 className="mt-3 text-3xl font-semibold text-white">选择两份人格画像</h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-white/58">
            Mirror Match 不判断你们是否“合适”，而是帮助你看见：你们共享什么、互补什么，以及可以从哪里开始更自然地理解彼此。
          </p>
        </div>

        <div className="grid items-center gap-5 lg:grid-cols-[1fr_auto_1fr]">
          <ProfileMatchCard
            title="我的画像"
            subtitle="默认读取当前 Mirror Card 数据"
            summary={`AI 总结：${readyProfile.aiProfile?.summary ?? "尚未生成 AI 总结"}`}
            tags={myInterests}
            tone="aqua"
            delay={0.05}
            stats={[
              { label: "MBTI", value: getMbti(readyProfile) },
              { label: "兴趣数", value: `${myInterests.length} 个` },
              { label: "画像状态", value: myHasLocalProfile ? "已读取" : "示例数据" }
            ]}
          >
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/card"
                className="inline-flex flex-1 items-center justify-center rounded-full bg-white px-4 py-3 text-sm font-medium text-mirror-ink transition hover:scale-[1.02] active:scale-95"
              >
                查看我的 Mirror Card
              </Link>
              <button
                onClick={refreshLocalProfile}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/15 active:scale-95"
              >
                <RefreshCw className="h-4 w-4" />
                刷新本地画像
              </button>
            </div>
          </ProfileMatchCard>

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/18 bg-white/10 text-mirror-aqua shadow-glow backdrop-blur-xl lg:h-20 lg:w-20">
            <ArrowLeftRight className="h-6 w-6" />
          </div>

          <ProfileMatchCard
            title="对方画像"
            subtitle="粘贴或上传对方分享的画像数据"
            summary={
              otherProfile
                ? `已载入：${otherProfile.aiProfile?.summary ?? otherProfile.selfProfile?.bio ?? "对方画像数据"}`
                : "等待载入对方 Mirror Card JSON。"
            }
            tags={otherInterests}
            tone="blush"
            delay={0.16}
            stats={[
              { label: "MBTI", value: otherProfile ? getMbti(otherProfile) : "未载入" },
              { label: "兴趣数", value: otherProfile ? `${otherInterests.length} 个` : "--" },
              { label: "画像状态", value: otherProfile ? "已载入" : "等待连接" }
            ]}
          >
            <div className="space-y-4">
              <textarea
                value={otherText}
                onChange={(event) => setOtherText(event.target.value)}
                placeholder="粘贴对方 Mirror Card JSON..."
                className="min-h-36 w-full resize-y rounded-3xl border border-white/15 bg-white/10 p-4 text-sm leading-6 text-white outline-none placeholder:text-white/36 focus:border-mirror-aqua/70"
              />
              <div className="grid gap-3 sm:grid-cols-3">
                <button
                  onClick={parseOther}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/15 active:scale-95"
                >
                  <Sparkles className="h-4 w-4" />
                  解析 JSON
                </button>
                <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/15 active:scale-95">
                  <FileUp className="h-4 w-4" />
                  上传对方画像
                  <input
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void readFile(file);
                    }}
                  />
                </label>
                <button
                  onClick={() => {
                    setOtherProfile(exampleProfile);
                    setOtherText(JSON.stringify(exampleProfile, null, 2));
                    setError("");
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/15 active:scale-95"
                >
                  <Upload className="h-4 w-4" />
                  使用示例画像
                </button>
              </div>
              {otherProfile && (
                <div className="rounded-2xl border border-mirror-aqua/20 bg-mirror-aqua/10 px-4 py-3 text-sm text-mirror-aqua">
                  已载入对方画像，可开始镜像匹配。
                </div>
              )}
            </div>
          </ProfileMatchCard>
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/15 bg-white/8 px-5 py-7 text-center shadow-[0_24px_80px_rgba(14,18,50,0.22)] backdrop-blur-xl sm:px-8">
        <button
          onClick={() => void startMatch()}
          disabled={loading || !otherProfile}
          className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-gradient-to-r from-mirror-aqua via-mirror-mist to-mirror-blush px-8 py-4 text-base font-semibold text-mirror-ink shadow-[0_0_60px_rgba(112,225,255,0.20)] transition hover:scale-[1.015] hover:shadow-[0_0_80px_rgba(255,182,213,0.28)] disabled:cursor-not-allowed disabled:opacity-55 active:scale-95 sm:w-auto"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <WandSparkles className="h-5 w-5" />}
          {loading ? "正在生成匹配分析..." : otherProfile ? "开始镜像匹配" : "请先载入对方画像"}
        </button>
        <p className="mt-4 text-sm text-white/56">
          Mirror Match 用于帮助彼此理解，不代表关系结论。
        </p>
        <div className="mx-auto mt-5 max-w-2xl">
          <ErrorAlert message={error} />
        </div>
      </section>

      <section ref={resultRef} className="space-y-6 scroll-mt-24 py-4">
        {!result && <MatchEmptyState />}

        {result && (
          <div className="space-y-8">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-mirror-aqua">Match Dashboard</p>
              <h2 className="mt-3 text-3xl font-semibold text-white">镜像匹配仪表盘</h2>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              <MatchMetricCard
                title="兴趣重合度"
                value={result.interestOverlap}
                description="你们共同关注的主题比例"
                icon={Sparkles}
                delay={0}
              />
              <MatchMetricCard
                title="性格互补度"
                value={result.personalityComplement}
                description="两种人格倾向的互补程度"
                icon={Brain}
                delay={0.08}
              />
              <MatchMetricCard
                title="聊天风格匹配度"
                value={result.chatStyleMatch}
                description="表达节奏与互动方式的匹配程度"
                icon={MessageCircleHeart}
                delay={0.16}
              />
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <GlassCard className="min-h-full">
                <h3 className="mb-4 text-xl font-semibold text-white">共同兴趣</h3>
                <div className="flex flex-wrap gap-2">
                  {result.commonInterests.length > 0 ? (
                    result.commonInterests.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-white/12 bg-gradient-to-r from-mirror-aqua/18 to-mirror-blush/16 px-4 py-2 text-sm text-white/82"
                      >
                        {item}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-white/60">暂未发现明显共同兴趣，可以从生活经历开始聊。</p>
                  )}
                </div>
              </GlassCard>

              <GlassCard className="min-h-full">
                <h3 className="mb-4 text-xl font-semibold text-white">推荐破冰话题</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {result.icebreakers.map((item) => (
                    <div
                      key={item}
                      className="rounded-2xl border border-white/10 bg-white/8 p-4 text-sm leading-6 text-white/72 transition hover:-translate-y-0.5 hover:bg-white/12"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <GlassCard>
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-mirror-blush/14 text-mirror-blush">
                    <HeartHandshake className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-semibold text-white">你们的互补点</h3>
                </div>
                <ul className="space-y-3 text-sm leading-6 text-white/70">
                  {result.complementPoints.map((item) => (
                    <li key={item} className="rounded-2xl bg-white/8 p-4">
                      {item}
                    </li>
                  ))}
                </ul>
              </GlassCard>

              <GlassCard>
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-mirror-aqua/14 text-mirror-aqua">
                    <ArrowLeftRight className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-semibold text-white">可能需要理解的差异</h3>
                </div>
                <ul className="space-y-3 text-sm leading-6 text-white/70">
                  {result.possibleFriction.map((item) => (
                    <li key={item} className="rounded-2xl bg-white/8 p-4">
                      {item}
                    </li>
                  ))}
                </ul>
              </GlassCard>
            </div>

            <GlassCard className="relative overflow-hidden">
              <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-mirror-aqua/16 blur-3xl" />
              <div className="relative flex flex-col gap-5 md:flex-row md:items-start">
                <XiaoMeAvatar size="lg" />
                <div>
                  <p className="text-sm uppercase tracking-[0.28em] text-mirror-mist">Xiao Me Insight</p>
                  <h3 className="mt-2 text-2xl font-semibold text-white">小 Me 的镜像解读</h3>
                  <p className="mt-4 text-base leading-8 text-white/74">{result.summary}</p>
                </div>
              </div>
            </GlassCard>
          </div>
        )}
      </section>
    </div>
  );
}
