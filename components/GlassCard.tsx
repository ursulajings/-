import type { ReactNode } from "react";

type GlassCardProps = {
  children: ReactNode;
  className?: string;
};

export default function GlassCard({ children, className = "" }: GlassCardProps) {
  return (
    <section
      className={`glass rounded-[2rem] p-5 transition duration-300 hover:-translate-y-1 hover:border-white/30 hover:shadow-glow sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}
