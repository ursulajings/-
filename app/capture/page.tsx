"use client";

import Link from "next/link";
import { ArrowRight, BrainCircuit } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import ChatWindow from "@/components/ChatWindow";
import ErrorAlert from "@/components/ErrorAlert";
import GlassCard from "@/components/GlassCard";
import InterestUploader from "@/components/InterestUploader";
import LoadingState from "@/components/LoadingState";
import PrivacyNotice from "@/components/PrivacyNotice";
import { STORAGE_KEYS } from "@/lib/constants";
import { getLocalValue, setLocalValue } from "@/lib/storage";
import type { AIPersonalityProfile, ChatMessage, InterestAnalysis } from "@/lib/types";

export default function CapturePage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [interestAnalysis, setInterestAnalysis] = useState<InterestAnalysis | null>(null);
  const [aiProfile, setAiProfile] = useState<AIPersonalityProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setMessages(getLocalValue<ChatMessage[]>(STORAGE_KEYS.chatMessages, []));
    setInterestAnalysis(getLocalValue<InterestAnalysis | null>(STORAGE_KEYS.interestAnalysis, null));
    setAiProfile(getLocalValue<AIPersonalityProfile | null>(STORAGE_KEYS.aiProfile, null));
  }, []);

  const analyze = async () => {
    const userRounds = messages.filter((message) => message.role === "user").length;
    setLoading(true);
    setError(
      userRounds < 6 ? "当前线索较少，分析结果可能不稳定；建议继续和小 Me 聊几轮后再对比。" : ""
    );
    try {
      const response = await fetch("/api/analyze-personality", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatMessages: messages, interestAnalysis })
      });
      const data = (await response.json()) as AIPersonalityProfile & { error?: string };
      if (!response.ok) throw new Error(data.error || "AI 人格观察生成失败");
      setAiProfile(data);
      setLocalValue(STORAGE_KEYS.aiProfile, data);
      if (data.error) setError(`已使用本地 fallback：${data.error}`);
    } catch (event) {
      setError(event instanceof Error ? event.message : "AI 人格观察生成失败");
    } finally {
      setLoading(false);
    }
  };

  const handleMessagesChange = useCallback((next: ChatMessage[]) => setMessages(next), []);

  return (
    <div className="space-y-8">
      <div className="max-w-3xl">
        <p className="text-sm uppercase tracking-[0.3em] text-mirror-aqua">Mirror Capture</p>
        <h1 className="mt-3 text-4xl font-semibold text-white sm:text-5xl">收集“行为中的我”</h1>
        <p className="mt-4 leading-8 text-white/68">
          和小 Me 自然聊天，并主动导入兴趣文本。系统会从表达方式、主题偏好和兴趣线索中生成温和的人格观察。
        </p>
      </div>

      <PrivacyNotice />

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <GlassCard className="p-3 sm:p-4">
          <ChatWindow onMessagesChange={handleMessagesChange} />
        </GlassCard>
        <GlassCard>
          <InterestUploader onAnalysis={setInterestAnalysis} />
        </GlassCard>
      </div>

      <GlassCard className="space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-white">AI 人格观察</h2>
            <p className="mt-2 text-sm text-white/60">
              至少聊天 6 轮后更稳定；少于 6 轮也可生成，但会提示线索较少。
            </p>
          </div>
          <button
            onClick={() => void analyze()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 font-medium text-mirror-ink transition hover:scale-[1.02] disabled:opacity-60 active:scale-95"
          >
            <BrainCircuit className="h-5 w-5" />
            生成 AI 人格观察
          </button>
        </div>
        {loading && <LoadingState text="正在生成 AI 人格观察..." />}
        <ErrorAlert message={error} />
        {aiProfile && (
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="rounded-3xl bg-white/8 p-4 lg:col-span-2">
              <p className="text-sm text-white/55">一句话总结</p>
              <p className="mt-2 text-lg text-white">{aiProfile.summary}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {aiProfile.observedTags.map((tag) => (
                  <span key={tag} className="rounded-full bg-white/12 px-3 py-1 text-sm text-white/75">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="rounded-3xl bg-white/8 p-4">
              <p className="text-sm text-white/55">MBTI 倾向</p>
              <p className="mt-2 text-4xl font-semibold text-white">{aiProfile.mbtiPrediction.type}</p>
              <p className="mt-3 text-sm text-white/58">置信度 {Math.round(aiProfile.confidence * 100)}%</p>
            </div>
          </div>
        )}
        <Link href="/self" className="inline-flex items-center gap-2 text-mirror-aqua">
          继续填写 Self Mirror <ArrowRight className="h-4 w-4" />
        </Link>
      </GlassCard>
    </div>
  );
}
