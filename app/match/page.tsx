"use client";

import { motion } from "framer-motion";
import MatchDashboard from "@/components/MatchDashboard";
import MatchHeroVisual from "@/components/MatchHeroVisual";
import PrivacyNotice from "@/components/PrivacyNotice";

export default function MatchPage() {
  return (
    <div className="relative -mx-4 -mt-6 overflow-hidden rounded-[2.5rem] px-4 py-10 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(143,123,255,0.28)_0%,transparent_36%),radial-gradient(circle_at_top_right,rgba(112,225,255,0.22)_0%,transparent_32%),linear-gradient(180deg,rgba(8,8,23,0)_0%,rgba(18,18,34,0.45)_100%)]" />
      <div className="relative mx-auto max-w-7xl space-y-12">
        <section className="grid items-center gap-8 py-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="max-w-3xl"
          >
            <p className="inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm uppercase tracking-[0.28em] text-mirror-aqua backdrop-blur-xl">
              Mirror Match
            </p>
            <h1 className="mt-6 text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              不只是匹配，而是看见
              <span className="mirror-gradient-text"> 彼此的镜像</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-white/68 sm:text-lg">
              基于人格画像、兴趣分布和聊天风格，帮助两个人发现共同兴趣、互补点和更自然的破冰方式。
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {["兴趣重合度", "性格互补度", "聊天风格匹配度"].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/14 bg-white/10 px-4 py-2 text-sm text-white/72 backdrop-blur-xl"
                >
                  {item}
                </span>
              ))}
            </div>
          </motion.div>
          <MatchHeroVisual />
        </section>

        <MatchDashboard />

        <section className="pb-10">
          <PrivacyNotice compact />
        </section>
      </div>
    </div>
  );
}
