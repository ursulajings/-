"use client";

import { FileText, UploadCloud } from "lucide-react";
import { useEffect, useState } from "react";
import ErrorAlert from "@/components/ErrorAlert";
import InterestCharts from "@/components/InterestCharts";
import LoadingState from "@/components/LoadingState";
import { STORAGE_KEYS } from "@/lib/constants";
import { getLocalValue, setLocalValue } from "@/lib/storage";
import type { InterestAnalysis, Platform } from "@/lib/types";

const platforms: Array<{ key: Platform; label: string }> = [
  { key: "xiaohongshu", label: "小红书" },
  { key: "douyin", label: "抖音" },
  { key: "bilibili", label: "B站" },
  { key: "manual", label: "手动文本" }
];

export default function InterestUploader({
  onAnalysis
}: {
  onAnalysis?: (analysis: InterestAnalysis) => void;
}) {
  const [platform, setPlatform] = useState<Platform>("xiaohongshu");
  const [rawText, setRawText] = useState("");
  const [analysis, setAnalysis] = useState<InterestAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const stored = getLocalValue<InterestAnalysis | null>(STORAGE_KEYS.interestAnalysis, null);
    if (stored) setAnalysis(stored);
  }, []);

  const readFile = async (file: File) => {
    if (!/\.(csv|json|txt)$/i.test(file.name)) {
      setError("仅支持 .csv、.json、.txt 文件");
      return;
    }
    const text = await file.text();
    setRawText(text.slice(0, 20000));
    setError("");
  };

  const analyze = async () => {
    if (!rawText.trim()) {
      setError("请先上传文件或粘贴兴趣文本");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/analyze-interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform, rawText })
      });
      const data = (await response.json()) as InterestAnalysis & { error?: string };
      if (!response.ok) throw new Error(data.error || "兴趣分析失败");
      setAnalysis(data);
      setLocalValue(STORAGE_KEYS.interestAnalysis, data);
      onAnalysis?.(data);
      if (data.error) setError(`已使用本地 fallback：${data.error}`);
    } catch (event) {
      setError(event instanceof Error ? event.message : "兴趣分析失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-white">兴趣数据导入</h2>
        <p className="mt-2 text-sm leading-6 text-white/60">
          本产品不做未经授权的第三方数据读取，仅分析你主动上传或粘贴的文本。
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {platforms.map((item) => (
          <button
            key={item.key}
            onClick={() => setPlatform(item.key)}
            className={`rounded-full px-4 py-2 text-sm transition active:scale-95 ${
              platform === item.key ? "bg-white text-mirror-ink" : "bg-white/10 text-white/72 hover:bg-white/15"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <label className="flex cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed border-white/20 bg-white/8 p-6 text-center transition hover:bg-white/12">
        <UploadCloud className="mb-3 h-8 w-8 text-mirror-aqua" />
        <span className="font-medium text-white">上传 .csv / .json / .txt</span>
        <span className="mt-1 text-xs text-white/50">支持收藏标题、浏览标题、标签、简介文本</span>
        <input
          type="file"
          accept=".csv,.json,.txt,text/csv,application/json,text/plain"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void readFile(file);
          }}
        />
      </label>

      <textarea
        value={rawText}
        onChange={(event) => setRawText(event.target.value.slice(0, 20000))}
        placeholder="也可以直接粘贴标题、收藏内容、标签或简介文本..."
        className="min-h-40 w-full resize-y rounded-3xl border border-white/15 bg-white/10 px-4 py-3 text-sm leading-6 text-white outline-none placeholder:text-white/38 focus:border-mirror-aqua/70"
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          onClick={() => void analyze()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 font-medium text-mirror-ink transition hover:scale-[1.02] disabled:opacity-60 active:scale-95"
        >
          <FileText className="h-5 w-5" />
          分析兴趣数据
        </button>
        <p className="text-xs text-white/50">AI 不可用时会自动使用关键词规则 fallback。</p>
      </div>

      {loading && <LoadingState text="正在解析兴趣数据..." />}
      <ErrorAlert message={error} />
      {analysis && <InterestCharts analysis={analysis} />}
    </div>
  );
}
