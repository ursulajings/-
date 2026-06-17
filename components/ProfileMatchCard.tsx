"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";

type ProfileStat = {
  label: string;
  value: string;
};

export default function ProfileMatchCard({
  title,
  subtitle,
  summary,
  tags,
  stats,
  children,
  tone = "aqua",
  delay = 0
}: {
  title: string;
  subtitle: string;
  summary?: string;
  tags?: string[];
  stats?: ProfileStat[];
  children?: ReactNode;
  tone?: "aqua" | "blush";
  delay?: number;
}) {
  const gradient =
    tone === "aqua"
      ? "from-mirror-aqua via-mirror-mist to-white/80"
      : "from-mirror-blush via-mirror-mist to-mirror-aqua";

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay }}
      className="group relative overflow-hidden rounded-3xl border border-white/15 bg-white/10 p-6 shadow-[0_24px_80px_rgba(12,18,48,0.24)] backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-white/30 sm:p-7"
    >
      <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-white/10 blur-3xl transition group-hover:bg-mirror-aqua/15" />
      <div className="relative">
        <div className="flex items-start gap-4">
          <div className={`h-16 w-16 shrink-0 rounded-full bg-gradient-to-br ${gradient} p-[2px] shadow-glow`}>
            <div className="flex h-full w-full items-center justify-center rounded-full bg-mirror-ink/65 text-lg font-semibold text-white">
              {title.slice(0, 1)}
            </div>
          </div>
          <div className="min-w-0">
            <h3 className="text-2xl font-semibold text-white">{title}</h3>
            <p className="mt-1 text-sm text-white/56">{subtitle}</p>
          </div>
        </div>

        {summary && (
          <p className="mt-5 line-clamp-2 rounded-2xl border border-white/10 bg-white/8 p-4 text-sm leading-6 text-white/70">
            {summary}
          </p>
        )}

        {tags && tags.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {tags.slice(0, 5).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/12 bg-gradient-to-r from-white/14 to-white/7 px-3 py-1 text-xs text-white/78"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {stats && stats.length > 0 && (
          <div className="mt-5 grid gap-2 sm:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/8 p-3">
                <p className="text-xs text-white/45">{stat.label}</p>
                <p className="mt-1 truncate text-sm font-medium text-white">{stat.value}</p>
              </div>
            ))}
          </div>
        )}

        {children && <div className="mt-6">{children}</div>}
      </div>
    </motion.article>
  );
}
