"use client";

import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";

export default function MatchMetricCard({
  title,
  value,
  description,
  icon: Icon,
  delay = 0
}: {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  delay?: number;
}) {
  const background = `conic-gradient(from 180deg, #70e1ff ${value * 3.6}deg, rgba(255,255,255,0.12) 0deg)`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      className="group relative overflow-hidden rounded-3xl border border-white/15 bg-white/10 p-6 shadow-[0_24px_70px_rgba(12,18,48,0.22)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-white/30"
    >
      <div className="absolute -right-14 -top-14 h-32 w-32 rounded-full bg-mirror-aqua/16 blur-3xl transition group-hover:bg-mirror-blush/18" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/12 text-mirror-aqua">
            <Icon className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-white/62">{description}</p>
        </div>

        <div className="shrink-0">
          <div className="flex h-28 w-28 items-center justify-center rounded-full p-[6px]" style={{ background }}>
            <div className="flex h-full w-full items-center justify-center rounded-full bg-[#10122b] text-3xl font-semibold text-white shadow-inner">
              {value}%
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
