import { Loader2 } from "lucide-react";

export default function LoadingState({ text = "正在生成镜像..." }: { text?: string }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white/80">
      <Loader2 className="h-4 w-4 animate-spin text-mirror-aqua" />
      <span>{text}</span>
    </div>
  );
}
