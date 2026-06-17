import { Database, Eraser, LockKeyhole, ShieldAlert, UploadCloud } from "lucide-react";
import ClearLocalDataButton from "@/components/ClearLocalDataButton";
import GlassCard from "@/components/GlassCard";

const items = [
  {
    icon: UploadCloud,
    title: "不会未经授权读取第三方 App 数据",
    text: "Mirror ME 只分析用户主动上传或粘贴的文本，不会抓取小红书、抖音、B站等平台的未授权数据。"
  },
  {
    icon: LockKeyhole,
    title: "上传数据用途",
    text: "用户上传的数据仅用于生成兴趣画像、人格观察和匹配辅助分析。请不要上传身份证、手机号、住址、真实姓名等敏感隐私。"
  },
  {
    icon: Database,
    title: "本地与 Supabase 存储",
    text: "默认情况下数据保存在用户本地浏览器 localStorage。如果配置 Supabase，可将聊天记录、画像、兴趣分析和匹配结果保存到数据库。"
  },
  {
    icon: Eraser,
    title: "用户可清空数据",
    text: "用户可以在浏览器开发者工具中清空 localStorage，也可以在产品后续扩展中加入一键清除按钮。"
  },
  {
    icon: ShieldAlert,
    title: "不是医学诊断",
    text: "AI 分析不是医学诊断，不提供心理疾病评估。如果出现严重自伤、自杀或危机内容，请联系现实中的专业支持或当地紧急服务。"
  }
];

export default function PrivacyPage() {
  return (
    <div className="space-y-8">
      <div className="max-w-3xl">
        <p className="text-sm uppercase tracking-[0.3em] text-mirror-aqua">Privacy</p>
        <h1 className="mt-3 text-4xl font-semibold text-white sm:text-5xl">隐私说明</h1>
        <p className="mt-4 leading-8 text-white/68">
          Mirror ME 的设计原则是用户主动、用途清晰、不过度推断、随时可控。
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <GlassCard key={item.title}>
              <Icon className="mb-4 h-7 w-7 text-mirror-aqua" />
              <h2 className="text-xl font-semibold text-white">{item.title}</h2>
              <p className="mt-3 text-sm leading-7 text-white/68">{item.text}</p>
            </GlassCard>
          );
        })}
      </div>

      <GlassCard>
        <h2 className="text-2xl font-semibold text-white">建议</h2>
        <ul className="mt-4 space-y-3 text-sm leading-7 text-white/70">
          <li>• 上传兴趣数据前，可删除真实姓名、账号、联系方式等敏感内容。</li>
          <li>• 分析结果适合用于自我探索，不适合用于招聘、信贷、医疗、教育筛选等高风险场景。</li>
          <li>• 如果你使用公共电脑，请在使用后清空浏览器本地数据。</li>
        </ul>
        <div className="mt-6">
          <ClearLocalDataButton />
        </div>
      </GlassCard>
    </div>
  );
}
