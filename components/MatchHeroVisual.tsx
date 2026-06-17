"use client";

import { motion } from "framer-motion";

export default function MatchHeroVisual() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, delay: 0.12 }}
      className="relative min-h-[340px] overflow-hidden rounded-[2.5rem] border border-white/15 bg-white/10 p-6 shadow-[0_30px_90px_rgba(20,22,60,0.35)] backdrop-blur-2xl"
    >
      <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-mirror-aqua/20 blur-3xl" />
      <div className="absolute right-8 top-8 h-28 w-28 rounded-full bg-mirror-blush/20 blur-2xl" />
      <div className="absolute bottom-6 left-8 h-36 w-36 rounded-full bg-mirror-violet/25 blur-3xl" />

      <div className="relative flex h-full min-h-[288px] items-center justify-center">
        <div className="absolute left-[12%] top-1/2 z-10 -translate-y-1/2 rounded-[2rem] border border-white/18 bg-white/15 p-5 text-center backdrop-blur-2xl sm:left-[16%]">
          <div className="mx-auto mb-4 h-20 w-20 rounded-full bg-gradient-to-br from-mirror-aqua via-mirror-mist to-white/80 p-[2px] shadow-glow">
            <div className="flex h-full w-full items-center justify-center rounded-full bg-mirror-ink/55 text-sm font-semibold text-white">
              You
            </div>
          </div>
          <p className="text-sm font-medium text-white">你的镜像</p>
          <p className="mt-1 text-xs text-white/52">行为 + 自我认知</p>
        </div>

        <div className="absolute right-[12%] top-1/2 z-10 -translate-y-1/2 rounded-[2rem] border border-white/18 bg-white/15 p-5 text-center backdrop-blur-2xl sm:right-[16%]">
          <div className="mx-auto mb-4 h-20 w-20 rounded-full bg-gradient-to-br from-mirror-blush via-mirror-mist to-mirror-aqua p-[2px] shadow-glow">
            <div className="flex h-full w-full items-center justify-center rounded-full bg-mirror-ink/55 text-sm font-semibold text-white">
              Them
            </div>
          </div>
          <p className="text-sm font-medium text-white">对方镜像</p>
          <p className="mt-1 text-xs text-white/52">分享画像数据</p>
        </div>

        <div className="absolute left-[28%] right-[28%] top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-mirror-aqua/80 to-transparent" />
        <motion.div
          animate={{ scale: [1, 1.06, 1], opacity: [0.9, 1, 0.9] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          className="relative z-20 flex h-28 w-28 items-center justify-center rounded-full border border-white/30 bg-white/20 shadow-glow backdrop-blur-2xl"
        >
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-mirror-aqua/30 to-mirror-blush/30 blur-xl" />
          <div className="relative text-center">
            <p className="text-2xl font-semibold text-white">78%</p>
            <p className="text-xs text-white/60">Match</p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
