"use client";

import { useEffect, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import GlassCard from "@/components/GlassCard";
import type { InterestAnalysis } from "@/lib/types";

const COLORS = ["#70e1ff", "#c9b8ff", "#ffb6d5", "#ffb86b", "#8f7bff", "#e9edf7"];

export default function InterestCharts({ analysis }: { analysis: InterestAnalysis }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <GlassCard className="p-4">
        <h3 className="mb-4 font-semibold text-white">兴趣分布</h3>
        <div className="h-64">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analysis.interestCategories}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={92}
                  paddingAngle={4}
                >
                  {analysis.interestCategories.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "rgba(15, 16, 40, 0.92)",
                    border: "1px solid rgba(255,255,255,0.16)",
                    borderRadius: 16,
                    color: "#fff"
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full rounded-3xl bg-white/8" />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {analysis.interestCategories.map((category, index) => (
            <span key={category.name} className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/72">
              <span style={{ color: COLORS[index % COLORS.length] }}>●</span> {category.name} {category.value}
            </span>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="space-y-5 p-4">
        <div>
          <h3 className="mb-3 font-semibold text-white">关键词云</h3>
          <div className="flex flex-wrap gap-2">
            {analysis.keywords.map((keyword, index) => (
              <span
                key={`${keyword}-${index}`}
                className="rounded-full border border-white/12 bg-white/10 px-3 py-1 text-white/80"
                style={{ fontSize: `${12 + (index % 5) * 2}px` }}
              >
                {keyword}
              </span>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 flex justify-between text-sm">
            <span className="text-white/70">兴趣稳定度</span>
            <span className="text-white">{analysis.interestStability}%</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-white/12">
            <div
              className="h-full rounded-full bg-gradient-to-r from-mirror-aqua to-mirror-blush"
              style={{ width: `${analysis.interestStability}%` }}
            />
          </div>
        </div>

        <div>
          <h3 className="mb-3 font-semibold text-white">高频主题</h3>
          <div className="grid gap-2">
            {analysis.highFrequencyTopics.map((topic) => (
              <div key={topic} className="rounded-2xl bg-white/8 px-4 py-2 text-sm text-white/72">
                {topic}
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-3 font-semibold text-white">隐性兴趣推测</h3>
          <div className="grid gap-2">
            {analysis.implicitInterests.map((item) => (
              <div key={item} className="rounded-2xl border border-white/12 bg-mirror-aqua/8 px-4 py-3 text-sm text-white/72">
                {item}
              </div>
            ))}
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
