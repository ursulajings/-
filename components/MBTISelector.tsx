"use client";

import { ExternalLink } from "lucide-react";
import { MBTI_TYPES } from "@/lib/constants";

export default function MBTISelector({
  value,
  onChange
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-white outline-none focus:border-mirror-aqua/70"
      >
        {MBTI_TYPES.map((type) => (
          <option key={type} value={type} className="bg-mirror-ink">
            {type}
          </option>
        ))}
      </select>
      <a
        href="https://www.16personalities.com/ch"
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white transition hover:bg-white/15 active:scale-95"
      >
        去完成 MBTI 测试 <ExternalLink className="h-4 w-4" />
      </a>
    </div>
  );
}
