"use client";

import { X } from "lucide-react";
import { useState } from "react";

export default function TagInput({
  value,
  onChange,
  placeholder,
  max = 12
}: {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder: string;
  max?: number;
}) {
  const [draft, setDraft] = useState("");

  const addTag = () => {
    const tag = draft.trim();
    if (!tag || value.includes(tag) || value.length >= max) return;
    onChange([...value, tag]);
    setDraft("");
  };

  return (
    <div className="rounded-3xl border border-white/15 bg-white/8 p-3">
      <div className="mb-2 flex flex-wrap gap-2">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full bg-white/14 px-3 py-1 text-sm text-white/85"
          >
            {tag}
            <button
              type="button"
              onClick={() => onChange(value.filter((item) => item !== tag))}
              className="text-white/55 hover:text-white"
              aria-label={`删除 ${tag}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <input
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            addTag();
          }
        }}
        onBlur={addTag}
        placeholder={value.length >= max ? `最多 ${max} 个标签` : placeholder}
        className="w-full bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-white/38"
      />
    </div>
  );
}
