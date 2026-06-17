import { Sparkles } from "lucide-react";

export default function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-white/20 bg-white/5 p-6 text-center">
      <Sparkles className="mx-auto mb-3 h-8 w-8 text-mirror-mist" />
      <h3 className="font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm text-white/65">{description}</p>
    </div>
  );
}
