"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { clearMirrorLocalData } from "@/lib/storage";

export default function ClearLocalDataButton() {
  const [message, setMessage] = useState("");

  return (
    <div className="space-y-3">
      <button
        onClick={() => {
          clearMirrorLocalData();
          setMessage("已清空本地聊天记录、画像、兴趣分析和匹配结果。");
        }}
        className="inline-flex items-center justify-center gap-2 rounded-full border border-red-200/30 bg-red-400/15 px-5 py-3 font-medium text-red-50 transition hover:bg-red-400/20 active:scale-95"
      >
        <Trash2 className="h-5 w-5" />
        清空本地数据
      </button>
      {message && <p className="text-sm text-mirror-aqua">{message}</p>}
    </div>
  );
}
