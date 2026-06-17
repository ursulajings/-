import { Brain, HeartHandshake, Lightbulb, Tags } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import type { CognitiveGapReport as CognitiveGapReportType } from "@/lib/types";

const traitNames: Record<string, string> = {
  openness: "开放性",
  conscientiousness: "尽责性",
  extraversion: "外向性",
  agreeableness: "宜人性",
  neuroticism: "神经质"
};

export default function CognitiveGapReport({ report }: { report: CognitiveGapReportType }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <GlassCard>
        <div className="mb-3 flex items-center gap-2">
          <Brain className="h-5 w-5 text-mirror-aqua" />
          <h3 className="font-semibold text-white">MBTI 差距</h3>
        </div>
        <p className="text-sm leading-6 text-white/72">{report.mbtiGap}</p>
      </GlassCard>

      <GlassCard>
        <div className="mb-3 flex items-center gap-2">
          <Tags className="h-5 w-5 text-mirror-blush" />
          <h3 className="font-semibold text-white">性格关键词差距</h3>
        </div>
        <p className="text-sm leading-6 text-white/72">{report.tagGap}</p>
      </GlassCard>

      <GlassCard className="lg:col-span-2">
        <div className="mb-4 flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-mirror-amber" />
          <h3 className="font-semibold text-white">大五人格差距</h3>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {Object.entries(report.bigFiveGap).map(([key, value]) => (
            <div key={key} className="rounded-2xl bg-white/8 p-4">
              <p className="mb-1 text-sm font-medium text-white">{traitNames[key] ?? key}</p>
              <p className="text-sm leading-6 text-white/65">{value}</p>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard>
        <h3 className="mb-3 font-semibold text-white">兴趣差距</h3>
        <p className="text-sm leading-6 text-white/72">{report.interestGap}</p>
      </GlassCard>

      <GlassCard>
        <div className="mb-3 flex items-center gap-2">
          <HeartHandshake className="h-5 w-5 text-mirror-mist" />
          <h3 className="font-semibold text-white">关系建议</h3>
        </div>
        <p className="text-sm leading-6 text-white/72">{report.relationshipAdvice}</p>
        <p className="mt-3 rounded-2xl bg-white/8 p-3 text-sm leading-6 text-white/66">
          {report.exampleText}
        </p>
      </GlassCard>
    </div>
  );
}
