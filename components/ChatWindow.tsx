"use client";

import { Send, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ErrorAlert from "@/components/ErrorAlert";
import LoadingState from "@/components/LoadingState";
import VoiceInputButton from "@/components/VoiceInputButton";
import XiaoMeAvatar from "@/components/XiaoMeAvatar";
import { STORAGE_KEYS } from "@/lib/constants";
import { getLocalValue, removeLocalValue, setLocalValue } from "@/lib/storage";
import type { ChatMessage } from "@/lib/types";

const initialAssistant: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "你好，我是小 Me。你可以像和一个温柔的镜像伙伴聊天一样，随便说说最近的生活、兴趣、困扰或让你开心的小事。",
  createdAt: new Date().toISOString()
};

export default function ChatWindow({
  onMessagesChange
}: {
  onMessagesChange?: (messages: ChatMessage[]) => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([initialAssistant]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = getLocalValue<ChatMessage[]>(STORAGE_KEYS.chatMessages, []);
    if (stored.length > 0) setMessages(stored);
  }, []);

  useEffect(() => {
    onMessagesChange?.(messages);
    setLocalValue(STORAGE_KEYS.chatMessages, messages);
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, onMessagesChange]);

  const userRounds = useMemo(() => messages.filter((item) => item.role === "user").length, [messages]);

  const appendVoiceText = useCallback((text: string) => {
    setInput((value) => `${value}${value ? " " : ""}${text}`.slice(0, 1200));
  }, []);

  const submit = async () => {
    const content = input.trim();
    if (!content || loading) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      createdAt: new Date().toISOString()
    };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages })
      });
      const data = (await response.json()) as { assistantMessage?: string; warning?: string };
      if (!response.ok) throw new Error(data.assistantMessage || "连接失败，请稍后重试");

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data.assistantMessage || "我在这里，愿意继续听你说。",
        createdAt: new Date().toISOString()
      };
      setMessages((current) => [...current, assistantMessage]);
      if (data.warning) setError(data.warning);
    } catch {
      setError("连接失败，请稍后重试");
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "连接失败，请稍后重试",
          createdAt: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clear = () => {
    removeLocalValue(STORAGE_KEYS.chatMessages);
    setMessages([initialAssistant]);
  };

  return (
    <div className="flex h-[680px] flex-col overflow-hidden rounded-[2rem] border border-white/15 bg-white/8">
      <div className="flex items-center justify-between border-b border-white/10 p-4">
        <div className="flex items-center gap-3">
          <XiaoMeAvatar />
          <div>
            <h2 className="font-semibold text-white">小 Me 自然聊天</h2>
            <p className="text-xs text-white/55">已完成 {userRounds} 轮，6 轮后分析会更稳定</p>
          </div>
        </div>
        <button
          onClick={clear}
          className="rounded-2xl border border-white/15 p-2 text-white/65 transition hover:bg-white/10 active:scale-95"
          aria-label="清空聊天"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.role === "assistant" ? "justify-end" : "justify-start"}`}
          >
            {message.role === "user" && (
              <div className="max-w-[78%] rounded-[1.4rem] rounded-bl-md bg-white px-4 py-3 text-sm leading-6 text-mirror-ink">
                {message.content}
              </div>
            )}
            {message.role === "assistant" && (
              <>
                <div className="max-w-[78%] rounded-[1.4rem] rounded-br-md border border-white/15 bg-white/12 px-4 py-3 text-sm leading-6 text-white/86">
                  {message.content}
                </div>
                <XiaoMeAvatar size="sm" />
              </>
            )}
          </div>
        ))}
        {loading && <LoadingState text="小 Me 正在回复..." />}
      </div>

      <div className="space-y-3 border-t border-white/10 p-4">
        {userRounds < 6 && (
          <p className="rounded-2xl bg-mirror-amber/12 px-4 py-2 text-xs text-mirror-amber">
            当前线索较少，分析结果可能不稳定。你仍然可以随时生成 AI 人格观察。
          </p>
        )}
        <ErrorAlert message={error} />
        <div className="flex gap-2">
          <VoiceInputButton onTranscript={appendVoiceText} onUnsupported={setError} />
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value.slice(0, 1200))}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void submit();
              }
            }}
            placeholder="写下你想和小 Me 分享的内容..."
            className="min-h-[48px] flex-1 resize-none rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white outline-none placeholder:text-white/40 focus:border-mirror-aqua/70"
          />
          <button
            onClick={() => void submit()}
            disabled={loading || !input.trim()}
            className="rounded-2xl bg-white px-4 py-2 text-mirror-ink transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50 active:scale-95"
            aria-label="发送"
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
