"use client";

import { useEffect, useState } from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip
} from "recharts";
import { BIG_FIVE_LABELS } from "@/lib/constants";
import type { BigFive } from "@/lib/types";

export default function RadarChartBlock({ data, height = 260 }: { data: BigFive; height?: number }) {
  const [mounted, setMounted] = useState(false);
  const chartData = (Object.keys(BIG_FIVE_LABELS) as Array<keyof BigFive>).map((key) => ({
    trait: BIG_FIVE_LABELS[key].split(" ")[0],
    value: data[key]
  }));

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div style={{ height }} className="w-full rounded-3xl bg-white/8" />;
  }

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={chartData}>
          <PolarGrid stroke="rgba(255,255,255,0.18)" />
          <PolarAngleAxis dataKey="trait" tick={{ fill: "rgba(255,255,255,0.72)", fontSize: 12 }} />
          <Tooltip
            contentStyle={{
              background: "rgba(15, 16, 40, 0.92)",
              border: "1px solid rgba(255,255,255,0.16)",
              borderRadius: 16,
              color: "#fff"
            }}
          />
          <Radar
            dataKey="value"
            stroke="#70e1ff"
            fill="#70e1ff"
            fillOpacity={0.32}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
