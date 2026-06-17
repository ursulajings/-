"use client";

import { toPng } from "html-to-image";
import Link from "next/link";
import { Copy, Download, RefreshCw, Rotate3D, UserPen } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import ErrorAlert from "@/components/ErrorAlert";
import MBTIBarChart from "@/components/MBTIBarChart";
import RadarChartBlock from "@/components/RadarChartBlock";
import { DEFAULT_SELF_PROFILE, FALLBACK_AI_PROFILE, FALLBACK_INTEREST_ANALYSIS } from "@/lib/constants";
import type { AIPersonalityProfile, InterestAnalysis, SelfProfile } from "@/lib/types";

const COLORS = ["#70e1ff", "#c9b8ff", "#ffb6d5", "#ffb86b", "#8f7bff"];

export default function MirrorFlipCard({
  aiProfile,
  selfProfile,
  interestAnalysis,
  onRegenerate
}: {
  aiProfile?: AIPersonalityProfile | null;
  selfProfile?: SelfProfile | null;
  interestAnalysis?: InterestAnalysis | null;
  onRegenerate?: () => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const [message, setMessage] = useState("");
  const [mounted, setMounted] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const ai = aiProfile ?? FALLBACK_AI_PROFILE;
  const self = selfProfile ?? DEFAULT_SELF_PROFILE;
  const interest = interestAnalysis ?? FALLBACK_INTEREST_ANALYSIS;

  useEffect(() => {
    setMounted(true);
  }, []);

  const download = async () => {
    if (!cardRef.current) return;
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        backgroundColor: "#10112b",
        pixelRatio: 2
      });
      const link = document.createElement("a");
      link.download = "mirror-me-card.png";
      link.href = dataUrl;
      link.click();
      setMessage("已生成 PNG 下载。");
    } catch {
      setMessage("下载失败，请稍后重试。");
    }
  };

  const copyJson = async () => {
    const payload = {
      aiProfile: ai,
      selfProfile: self,
      interestAnalysis: interest,
      generatedAt: new Date().toISOString()
    };
    await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    setMessage("已复制人格 JSON，可作为本地分享内容。");
  };

  return (
    <div className="space-y-5">
      <div className="mx-auto max-w-4xl [perspective:1800px]">
        <button
          onClick={() => setFlipped((value) => !value)}
          className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white/75 transition hover:bg-white/15 active:scale-95"
        >
          <Rotate3D className="h-4 w-4" />
          点击卡片翻转
        </button>

        <div
          ref={cardRef}
          onClick={() => setFlipped((value) => !value)}
          className={`preserve-3d relative min-h-[760px] cursor-pointer transition duration-700 ${
            flipped ? "[transform:rotateY(180deg)]" : ""
          }`}
        >
          <div className="backface-hidden glass absolute inset-0 overflow-hidden rounded-[2.2rem] p-5 sm:p-8">
            <div className="absolute -right-24 top-0 h-64 w-64 rounded-full bg-mirror-aqua/20 blur-3xl" />
            <div className="relative space-y-5">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-mirror-aqua">Mirror Card</p>
                <h2 className="mt-2 text-3xl font-semibold text-white">行为中的我</h2>
                <p className="mt-3 text-white/72">{ai.summary}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {ai.observedTags.map((tag) => (
                  <span key={tag} className="rounded-full bg-white/12 px-3 py-1 text-sm text-white/80">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-3xl bg-white/8 p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-semibold text-white">MBTI 倾向推测</h3>
                    <span className="rounded-full bg-white px-3 py-1 font-semibold text-mirror-ink">
                      {ai.mbtiPrediction.type}
                    </span>
                  </div>
                  <MBTIBarChart data={ai.mbtiPrediction} />
                </div>
                <div className="rounded-3xl bg-white/8 p-4">
                  <h3 className="mb-2 font-semibold text-white">大五人格雷达图</h3>
                  <RadarChartBlock data={ai.bigFivePrediction} height={220} />
                </div>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-3xl bg-white/8 p-4">
                  <h3 className="mb-3 font-semibold text-white">兴趣分布饼图</h3>
                  <div className="h-56">
                    {mounted ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={interest.interestCategories}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={48}
                            outerRadius={78}
                          >
                            {interest.interestCategories.map((entry, index) => (
                              <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full rounded-3xl bg-white/8" />
                    )}
                  </div>
                </div>
                <div className="rounded-3xl bg-white/8 p-4">
                  <h3 className="mb-3 font-semibold text-white">行为证据摘要</h3>
                  <ul className="space-y-2 text-sm leading-6 text-white/68">
                    {ai.evidence.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                  <p className="mt-4 text-sm text-white/60">置信度：{Math.round(ai.confidence * 100)}%</p>
                </div>
              </div>
            </div>
          </div>

          <div className="backface-hidden glass absolute inset-0 overflow-hidden rounded-[2.2rem] p-5 [transform:rotateY(180deg)] sm:p-8">
            <div className="absolute -left-24 bottom-0 h-64 w-64 rounded-full bg-mirror-blush/20 blur-3xl" />
            <div className="relative space-y-5">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-mirror-blush">Self Mirror</p>
                <h2 className="mt-2 text-3xl font-semibold text-white">自我认知中的我</h2>
                <p className="mt-3 rounded-3xl bg-white/8 p-4 text-white/72">{self.bio}</p>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-3xl bg-white/8 p-4">
                  <p className="text-sm text-white/55">用户自填 MBTI</p>
                  <p className="mt-2 text-5xl font-semibold text-white">{self.mbti}</p>
                </div>
                <div className="rounded-3xl bg-white/8 p-4">
                  <h3 className="mb-2 font-semibold text-white">自评大五人格</h3>
                  <RadarChartBlock data={self.bigFive} height={220} />
                </div>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-3xl bg-white/8 p-4">
                  <h3 className="mb-3 font-semibold text-white">自填性格关键词</h3>
                  <div className="flex flex-wrap gap-2">
                    {self.selfTags.map((tag) => (
                      <span key={tag} className="rounded-full bg-white/12 px-3 py-1 text-sm text-white/80">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="rounded-3xl bg-white/8 p-4">
                  <h3 className="mb-3 font-semibold text-white">自认为的兴趣</h3>
                  <div className="flex flex-wrap gap-2">
                    {self.selfInterests.map((tag) => (
                      <span key={tag} className="rounded-full bg-white/12 px-3 py-1 text-sm text-white/80">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <p className="rounded-3xl border border-white/12 bg-white/8 p-4 text-sm leading-6 text-white/65">
                这张卡片展示的是你主动描述的自我画像，用于和“行为中的我”进行温和对比。
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <button
          onClick={() => void download()}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 font-medium text-mirror-ink transition hover:scale-[1.02] active:scale-95"
        >
          <Download className="h-5 w-5" />
          下载人格卡片
        </button>
        <button
          onClick={() => void copyJson()}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 py-3 font-medium text-white transition hover:bg-white/15 active:scale-95"
        >
          <Copy className="h-5 w-5" />
          复制分享链接 / JSON
        </button>
        <Link
          href="/self"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 py-3 font-medium text-white transition hover:bg-white/15 active:scale-95"
        >
          <UserPen className="h-5 w-5" />
          编辑自我认知
        </Link>
        <button
          onClick={onRegenerate}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 py-3 font-medium text-white transition hover:bg-white/15 active:scale-95"
        >
          <RefreshCw className="h-5 w-5" />
          重新生成 AI 分析
        </button>
      </div>
      <ErrorAlert message={message} />
    </div>
  );
}
