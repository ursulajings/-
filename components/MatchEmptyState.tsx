import { MessageCircleHeart, Radar, Sparkles } from "lucide-react";

const placeholders = [
  { label: "兴趣重合度", icon: Sparkles },
  { label: "性格互补度", icon: Radar },
  { label: "聊天风格匹配度", icon: MessageCircleHeart }
];

export default function MatchEmptyState() {
  return (
    <section className="rounded-[2rem] border border-white/15 bg-white/8 p-6 shadow-[0_24px_80px_rgba(14,18,50,0.22)] backdrop-blur-xl sm:p-8">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-white/18 bg-white/12 shadow-glow">
          <Sparkles className="h-7 w-7 text-mirror-aqua" />
        </div>
        <h2 className="text-2xl font-semibold text-white">等待一次镜像连接</h2>
        <p className="mt-3 text-sm leading-7 text-white/62">
          载入对方画像后，系统会从兴趣、人格和表达风格三个维度生成匹配解读。
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {placeholders.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-3xl border border-white/10 bg-white/8 p-5">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white/50">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="text-sm font-medium text-white/70">{item.label}</p>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-1/3 animate-pulse rounded-full bg-white/16" />
              </div>
              <p className="mt-4 text-3xl font-semibold text-white/30">--</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
