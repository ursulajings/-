"use client";

import Link from "next/link";
import { ArrowRight, Save } from "lucide-react";
import { useEffect, useState } from "react";
import BigFiveSliders from "@/components/BigFiveSliders";
import ErrorAlert from "@/components/ErrorAlert";
import GlassCard from "@/components/GlassCard";
import MBTISelector from "@/components/MBTISelector";
import PrivacyNotice from "@/components/PrivacyNotice";
import TagInput from "@/components/TagInput";
import { DEFAULT_SELF_PROFILE, STORAGE_KEYS } from "@/lib/constants";
import { getLocalValue, setLocalValue } from "@/lib/storage";
import type { SelfProfile } from "@/lib/types";

export default function SelfPage() {
  const [profile, setProfile] = useState<SelfProfile>(DEFAULT_SELF_PROFILE);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setProfile(getLocalValue<SelfProfile>(STORAGE_KEYS.selfProfile, DEFAULT_SELF_PROFILE));
  }, []);

  const save = () => {
    if (profile.selfTags.length < 3 || profile.selfTags.length > 8) {
      setError("性格关键词建议填写 3-8 个。");
      return;
    }
    if (profile.bio.length > 50) {
      setError("自我介绍不能超过 50 字。");
      return;
    }
    setLocalValue(STORAGE_KEYS.selfProfile, profile);
    setMessage("已保存自我认知画像。");
    setError("");
  };

  return (
    <div className="space-y-8">
      <div className="max-w-3xl">
        <p className="text-sm uppercase tracking-[0.3em] text-mirror-blush">Self Mirror</p>
        <h1 className="mt-3 text-4xl font-semibold text-white sm:text-5xl">你眼中的自己</h1>
        <p className="mt-4 leading-8 text-white/68">
          这里不是 AI 对你的判断，而是你主动描述的自己。它将用于和“行为中的我”进行对比。
        </p>
      </div>

      <PrivacyNotice compact />

      <GlassCard className="space-y-7">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-white">1. MBTI 自填</h2>
            <MBTISelector value={profile.mbti} onChange={(mbti) => setProfile({ ...profile, mbti })} />
          </div>

          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-white">4. 兴趣爱好</h2>
            <TagInput
              value={profile.selfInterests}
              onChange={(selfInterests) => setProfile({ ...profile, selfInterests })}
              placeholder="例如：心理学、电影、旅行、音乐..."
              max={16}
            />
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-white">2. 大五人格自评</h2>
          <BigFiveSliders
            value={profile.bigFive}
            onChange={(bigFive) => setProfile({ ...profile, bigFive })}
          />
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-white">3. 性格关键词</h2>
          <TagInput
            value={profile.selfTags}
            onChange={(selfTags) => setProfile({ ...profile, selfTags })}
            placeholder="输入 3-8 个关键词，按 Enter 添加"
            max={8}
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">5. 50 字以内自我介绍</h2>
            <span className={profile.bio.length > 50 ? "text-red-200" : "text-white/55"}>
              {profile.bio.length}/50
            </span>
          </div>
          <textarea
            value={profile.bio}
            onChange={(event) => {
              const next = event.target.value;
              setProfile({ ...profile, bio: next.slice(0, 50) });
            }}
            placeholder="喜欢观察人，也喜欢理解自己。"
            className="min-h-28 w-full rounded-3xl border border-white/15 bg-white/10 p-4 text-white outline-none placeholder:text-white/38 focus:border-mirror-aqua/70"
          />
        </div>

        <ErrorAlert message={error || message} />

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            onClick={save}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 font-medium text-mirror-ink transition hover:scale-[1.02] active:scale-95"
          >
            <Save className="h-5 w-5" />
            保存自我认知画像
          </button>
          <Link
            href="/card"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-6 py-3 font-medium text-white transition hover:bg-white/15 active:scale-95"
          >
            进入 Mirror Card <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
