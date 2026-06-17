import { AlertCircle } from "lucide-react";

export default function ErrorAlert({ message }: { message: string }) {
  if (!message) return null;

  return (
    <div className="flex items-start gap-2 rounded-2xl border border-red-300/30 bg-red-500/12 px-4 py-3 text-sm text-red-100">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
