"use client";

import Link from "next/link";
import { BrainCircuit, MessageCircleMore } from "lucide-react";
import { useEffect, useState } from "react";
import CognitiveGapReport from "@/components/CognitiveGapReport";
import EmptyState from "@/components/EmptyState";
import ErrorAlert from "@/components/ErrorAlert";
import GlassCard from "@/components/GlassCard";
import LoadingState from "@/components/LoadingState";
import MirrorFlipCard from "@/components/MirrorFlipCard";
import PrivacyNotice from "@/components/PrivacyNotice";
import { STORAGE_KEYS } from "@/lib/constants";
import { buildMirrorCard, getLocalValue, setLocalValue } from "@/lib/storage";
import type {
  AIPersonalityProfile,
  ChatMessage,
  CognitiveGapReport as CognitiveGapReportType,
  InterestAnalysis,
  MirrorCardProfile,
  SelfProfile
} from "@/lib/types";

export default function CardPage() {
  const [card, setCard] = useState<MirrorCardProfile | null>(null);
  const [gap, setGap] = useState<CognitiveGapReportType | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [loadingGap, setLoadingGap] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const nextCard = buildMirrorCard();
    setCard(nextCard);
    setLocalValue(STORAGE_KEYS.mirrorCard, nextCard);
    setGap(getLocalValue<CognitiveGapReportType | null>(STORAGE_KEYS.cognitiveGap, null));
  }, []);

  const regenerateAi = async () => {
    setLoadingAi(true);
    setError("");
    try {
      const chatMessages = getLocalValue<ChatMessage[]>(STORAGE_KEYS.chatMessages, []);
      const interestAnalysis = getLocalValue<InterestAnalysis | null>(STORAGE_KEYS.interestAnalysis, null);
      const response = await fetch("/api/analyze-personality", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatMessages, interestAnalysis })
      });
      const data = (await response.json()) as AIPersonalityProfile & { error?: string };
      if (!response.ok) throw new Error(data.error || "重新生成 AI 分析失败");
      setLocalValue(STORAGE_KEYS.aiProfile, data);
      const nextCard = buildMirrorCard();
      setCard(nextCard);
      setLocalValue(STORAGE_KEYS.mirrorCard, nextCard);
      if (data.error) setError(`已使用本地 fallback：${data.error}`);
    } catch (event) {
      setError(event instanceof Error ? event.message : "重新生成 AI 分析失败");
    } finally {
      setLoadingAi(false);
    }
  };

  const generateGap = async () => {
    setLoadingGap(true);
    setError("");
    try {
      const aiProfile = getLocalValue<AIPersonalityProfile | null>(STORAGE_KEYS.aiProfile, null);
      const selfProfile = getLocalValue<SelfProfile | null>(STORAGE_KEYS.selfProfile, null);
      const interestAnalysis = getLocalValue<InterestAnalysis | null>(STORAGE_KEYS.interestAnalysis, null);
      const response = await fetch("/api/compare-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aiProfile, selfProfile, interestAnalysis })
      });
      const data = (await response.json()) as CognitiveGapReportType & { error?: string };
      if (!response.ok) throw new Error(data.error || "认知差距分析失败");
      setGap(data);
      setLocalValue(STORAGE_KEYS.cognitiveGap, data);
      if (data.error) setError(`已使用本地 fallback：${data.error}`);
    } catch (event) {
      setError(event instanceof Error ? event.message : "认知差距分析失败");
    } finally {
      setLoadingGap(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="max-w-3xl">
        <p className="text-sm uppercase tracking-[0.3em] text-mirror-aqua">Mirror Card</p>
        <h1 className="mt-3 text-4xl font-semibold text-white sm:text-5xl">你的动态人格镜像</h1>
        <p className="mt-4 leading-8 text-white/68">
          卡片正面展示“行为中的我”，反面展示“自我认知中的我”。点击卡片即可翻转。
        </p>
      </div>

      <PrivacyNotice compact />

      {!card?.aiProfile && !card?.selfProfile && (
        <EmptyState
          title="还没有完整画像"
          description="你可以先去 Capture 聊天/导入兴趣，或去 Self Mirror 填写自我认知。当前页面会显示备用示例。"
        />
      )}

      <MirrorFlipCard
        aiProfile={card?.aiProfile}
        selfProfile={card?.selfProfile}
        interestAnalysis={card?.interestAnalysis}
        onRegenerate={() => void regenerateAi()}
      />

      {loadingAi && <LoadingState text="正在重新生成 AI 分析..." />}
      <ErrorAlert message={error} />

      <GlassCard className="space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-white">认知差距分析</h2>
            <p className="mt-2 text-sm text-white/60">
              比较“行为中的我”和“自我认知中的我”，帮助理解情境差异，而不是判断对错。
            </p>
          </div>
          <button
            onClick={() => void generateGap()}
            disabled={loadingGap}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 font-medium text-mirror-ink transition hover:scale-[1.02] disabled:opacity-60 active:scale-95"
          >
            <BrainCircuit className="h-5 w-5" />
            生成认知差距分析
          </button>
        </div>
        {loadingGap && <LoadingState text="正在生成认知差距分析..." />}
        {gap && <CognitiveGapReport report={gap} />}
        <Link href="/capture" className="inline-flex items-center gap-2 text-mirror-aqua">
          回到 Capture 继续补充线索 <MessageCircleMore className="h-4 w-4" />
        </Link>
      </GlassCard>
    </div>
  );
}
