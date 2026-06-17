import type { MBTIPrediction } from "@/lib/types";

const pairs: Array<[keyof MBTIPrediction, keyof MBTIPrediction]> = [
  ["E", "I"],
  ["S", "N"],
  ["T", "F"],
  ["J", "P"]
];

export default function MBTIBarChart({ data }: { data: MBTIPrediction }) {
  return (
    <div className="space-y-3">
      {pairs.map(([left, right]) => (
        <div key={`${left}${right}`} className="space-y-1">
          <div className="flex justify-between text-xs text-white/60">
            <span>
              {left} {data[left]}%
            </span>
            <span>
              {right} {data[right]}%
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-white/12">
            <div
              className="h-full rounded-full bg-gradient-to-r from-mirror-aqua to-mirror-blush"
              style={{ width: `${Number(data[left])}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
