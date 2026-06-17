"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, GalleryVerticalEnd, MessageCircle } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import PrivacyNotice from "@/components/PrivacyNotice";

const steps = ["与小 Me 自然聊天", "导入兴趣数据", "填写自我认知", "生成可翻转人格卡片"];

export default function Hero() {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="space-y-8"
      >
        <div className="inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white/75">
          人格镜像 · AI self-discovery companion
        </div>
        <div className="space-y-5">
          <h1 className="max-w-4xl text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl lg:text-7xl">
            你认识的是你以为的自己，还是
            <span className="mirror-gradient-text"> 行为中的真实自己？</span>
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-white/72">
            通过 AI 自然聊天、兴趣数据分析和自我认知填写，生成你的动态人格镜像。
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/capture"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 font-medium text-mirror-ink transition hover:scale-[1.02] active:scale-95"
          >
            <MessageCircle className="h-5 w-5" />
            开始和小 Me 聊天
          </Link>
          <Link
            href="/card"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3 font-medium text-white transition hover:bg-white/15 active:scale-95"
          >
            <GalleryVerticalEnd className="h-5 w-5" />
            查看人格卡片示例
          </Link>
        </div>
        <PrivacyNotice compact />
      </motion.section>

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.7 }}
      >
        <GlassCard className="relative overflow-hidden">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-mirror-aqua/25 blur-3xl" />
          <div className="absolute -bottom-20 left-10 h-56 w-56 rounded-full bg-mirror-blush/20 blur-3xl" />
          <div className="relative space-y-5">
            <div className="rounded-[1.6rem] border border-white/15 bg-white/10 p-5">
              <p className="text-sm text-white/60">Mirror Card Preview</p>
              <h2 className="mt-2 text-2xl font-semibold">行为中的我</h2>
              <p className="mt-3 text-white/68">
                从当前线索看，你可能重视深度关系、意义感和情绪真实。
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {["高自我反思", "情绪觉察", "深度表达", "开放探索"].map((tag) => (
                  <span key={tag} className="rounded-full bg-white/12 px-3 py-1 text-sm text-white/80">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {steps.map((step, index) => (
                <div key={step} className="rounded-3xl border border-white/12 bg-white/8 p-4">
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-semibold text-mirror-ink">
                    {index + 1}
                  </div>
                  <p className="font-medium text-white">{step}</p>
                </div>
              ))}
            </div>
            <Link href="/capture" className="inline-flex items-center gap-2 text-sm text-mirror-aqua">
              开始探索 <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
