import { ShieldCheck } from "lucide-react";
import { DISCLAIMER } from "@/lib/constants";

export default function PrivacyNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div className="rounded-3xl border border-mirror-aqua/20 bg-mirror-aqua/10 p-4 text-sm text-white/75">
      <div className="flex items-start gap-3">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-mirror-aqua" />
        <div>
          <p className="font-medium text-white">温和提示</p>
          <p className="mt-1">{DISCLAIMER}</p>
          {!compact && (
            <p className="mt-2">
              请不要上传身份证、手机号、住址、真实姓名等敏感隐私。你可以随时清空本地聊天和画像数据。
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
