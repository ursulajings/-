"use client";

import { FileUp, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import EmptyState from "@/components/EmptyState";
import ErrorAlert from "@/components/ErrorAlert";
import GlassCard from "@/components/GlassCard";
import LoadingState from "@/components/LoadingState";
import { DEFAULT_SELF_PROFILE, FALLBACK_AI_PROFILE, FALLBACK_INTEREST_ANALYSIS, STORAGE_KEYS } from "@/lib/constants";
import { buildMirrorCard, getLocalValue, setLocalValue } from "@/lib/storage";
import type { MatchProfile, MatchResult, MirrorCardProfile } from "@/lib/types";

function ProgressCircle({ label, value }: { label: string; value: number }) {
  const background = `conic-gradient(#70e1ff ${value * 3.6}deg, rgba(255,255,255,0.12) 0deg)`;
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl bg-white/8 p-5">
      <div className="flex h-28 w-28 items-center justify-center rounded-full" style={{ background }}>
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-mirror-ink text-2xl font-semibold text-white">
          {value}
        </div>
      </div>
      <p className="text-center text-sm text-white/75">{label}</p>
    </div>
  );
}

const exampleProfile: MatchProfile = {
  name: "示例用户",
  aiProfile: {
    ...FALLBACK_AI_PROFILE,
    observedTags: ["行动计划", "温和倾听", "稳定陪伴"],
    communicationStyle: "表达节奏平稳，偏向先倾听再回应",
    socialStyle: "喜欢轻松、稳定、可持续的交流"
  },
  selfProfile: {
    ...DEFAULT_SELF_PROFILE,
    mbti: "ENFJ",
    selfTags: ["温暖", "行动派", "喜欢计划"],
    selfInterests: ["心理学", "电影", "咖啡", "徒步"]
  },
  interestAnalysis: {
    ...FALLBACK_INTEREST_ANALYSIS,
    keywords: ["心理学", "电影", "咖啡", "徒步", "效率", "情绪成长"]
  },
  generatedAt: new Date().toISOString()
};

export default function MatchDashboard() {
  const [myProfile, setMyProfile] = useState<MirrorCardProfile | null>(null);
  const [otherText, setOtherText] = useState("");
  const [otherProfile, setOtherProfile] = useState<MatchProfile | null>(null);
  const [result, setResult] = useState<MatchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

  const parseOther = () => {
    try {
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
    const profileB = otherProfile ?? exampleProfile;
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
    } catch (event) {
      setError(event instanceof Error ? event.message : "匹配失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-2">
        <GlassCard>
          <h2 className="text-xl font-semibold text-white">我的画像</h2>
          <p className="mt-2 text-sm text-white/60">默认读取当前用户 Mirror Card 数据，没有数据时使用本地示例。</p>
          <div className="mt-5 space-y-3">
            <p className="rounded-2xl bg-white/8 p-3 text-sm text-white/72">
              AI 总结：{readyProfile.aiProfile?.summary}
            </p>
            <div className="flex flex-wrap gap-2">
              {(readyProfile.selfProfile?.selfInterests ?? []).map((item) => (
                <span key={item} className="rounded-full bg-white/12 px-3 py-1 text-sm text-white/75">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="text-xl font-semibold text-white">对方画像</h2>
          <p className="mt-2 text-sm text-white/60">粘贴对方分享 JSON、上传 JSON 文件，或直接使用系统示例用户。</p>
          <textarea
            value={otherText}
            onChange={(event) => setOtherText(event.target.value)}
            placeholder="粘贴对方 Mirror Card JSON..."
            className="mt-4 min-h-36 w-full rounded-3xl border border-white/15 bg-white/10 p-4 text-sm text-white outline-none placeholder:text-white/38 focus:border-mirror-aqua/70"
          />
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              onClick={parseOther}
              className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/15 active:scale-95"
            >
              解析 JSON
            </button>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/15">
              <FileUp className="h-4 w-4" />
              上传 JSON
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
              onClick={() => setOtherProfile(exampleProfile)}
              className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/15 active:scale-95"
            >
              使用系统示例用户
            </button>
          </div>
          {otherProfile && <p className="mt-3 text-sm text-mirror-aqua">已载入对方画像。</p>}
        </GlassCard>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          onClick={() => void startMatch()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 font-medium text-mirror-ink transition hover:scale-[1.02] disabled:opacity-60 active:scale-95"
        >
          <Sparkles className="h-5 w-5" />
          开始匹配
        </button>
        <p className="text-sm text-white/55">Mirror Match 用于帮助彼此理解，不是恋爱或交友结论。</p>
      </div>

      {loading && <LoadingState text="正在计算匹配度..." />}
      <ErrorAlert message={error} />

      {!result && <EmptyState title="还没有匹配结果" description="载入对方画像后点击开始匹配。" />}

      {result && (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-3">
            <ProgressCircle label="兴趣重合度" value={result.interestOverlap} />
            <ProgressCircle label="性格互补度" value={result.personalityComplement} />
            <ProgressCircle label="聊天风格匹配度" value={result.chatStyleMatch} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <GlassCard>
              <h3 className="mb-3 font-semibold text-white">共同兴趣</h3>
              <div className="flex flex-wrap gap-2">
                {result.commonInterests.length > 0 ? (
                  result.commonInterests.map((item) => (
                    <span key={item} className="rounded-full bg-white/12 px-3 py-1 text-sm text-white/75">
                      {item}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-white/60">暂未发现完全重合的关键词，可以从生活经历开始聊。</p>
                )}
              </div>
            </GlassCard>
            <GlassCard>
              <h3 className="mb-3 font-semibold text-white">AI 总结</h3>
              <p className="text-sm leading-6 text-white/72">{result.summary}</p>
            </GlassCard>
            <GlassCard>
              <h3 className="mb-3 font-semibold text-white">互补点</h3>
              <ul className="space-y-2 text-sm text-white/70">
                {result.complementPoints.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </GlassCard>
            <GlassCard>
              <h3 className="mb-3 font-semibold text-white">潜在摩擦点</h3>
              <ul className="space-y-2 text-sm text-white/70">
                {result.possibleFriction.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </GlassCard>
            <GlassCard className="lg:col-span-2">
              <h3 className="mb-3 font-semibold text-white">推荐破冰话题</h3>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {result.icebreakers.map((item) => (
                  <div key={item} className="rounded-2xl bg-white/8 p-3 text-sm text-white/72">
                    {item}
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
}
