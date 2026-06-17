"use client";

import { BIG_FIVE_LABELS } from "@/lib/constants";
import type { BigFive } from "@/lib/types";

export default function BigFiveSliders({
  value,
  onChange
}: {
  value: BigFive;
  onChange: (value: BigFive) => void;
}) {
  const keys = Object.keys(BIG_FIVE_LABELS) as Array<keyof BigFive>;

  return (
    <div className="space-y-5">
      {keys.map((key) => (
        <label key={key} className="block">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="text-sm text-white/78">{BIG_FIVE_LABELS[key]}</span>
            <span className="rounded-full bg-white/12 px-3 py-1 text-sm text-white">{value[key]}</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={value[key]}
            onChange={(event) => onChange({ ...value, [key]: Number(event.target.value) })}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-mirror-aqua"
          />
        </label>
      ))}
    </div>
  );
}
