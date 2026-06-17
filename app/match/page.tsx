import MatchDashboard from "@/components/MatchDashboard";
import PrivacyNotice from "@/components/PrivacyNotice";

export default function MatchPage() {
  return (
    <div className="space-y-8">
      <div className="max-w-3xl">
        <p className="text-sm uppercase tracking-[0.3em] text-mirror-blush">Mirror Match</p>
        <h1 className="mt-3 text-4xl font-semibold text-white sm:text-5xl">两个人的兴趣与人格匹配</h1>
        <p className="mt-4 leading-8 text-white/68">
          Mirror Match 不是普通交友软件，而是帮助两个人更深入理解彼此的辅助工具。
        </p>
      </div>
      <PrivacyNotice compact />
      <MatchDashboard />
    </div>
  );
}
