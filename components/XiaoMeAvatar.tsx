import { Bot } from "lucide-react";

export default function XiaoMeAvatar({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const classes = {
    sm: "h-9 w-9",
    md: "h-12 w-12",
    lg: "h-24 w-24"
  };

  return (
    <div
      className={`${classes[size]} animate-breathe rounded-[35%] border border-white/25 bg-gradient-to-br from-mirror-mist via-mirror-aqua to-mirror-blush p-[2px] shadow-glow`}
    >
      <div className="flex h-full w-full items-center justify-center rounded-[35%] bg-mirror-ink/70">
        <Bot className={size === "lg" ? "h-10 w-10 text-white" : "h-5 w-5 text-white"} />
      </div>
    </div>
  );
}
