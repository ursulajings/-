import { NextResponse } from "next/server";
import { CHAT_SYSTEM_PROMPT, chatCompletion, hasAIKey } from "@/lib/ai";
import type { ChatMessage } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { messages?: ChatMessage[] };
    const messages = body.messages ?? [];

    if (!hasAIKey) {
      return NextResponse.json({
        assistantMessage:
          "我已经收到你的分享了。当前还没有配置 OPENAI_API_KEY，所以我先用本地模式陪你聊：你愿意多说一点最近让你印象很深的一件小事吗？",
        usedFallback: true,
        warning: "请在环境变量中配置 OPENAI_API_KEY"
      });
    }

    const assistantMessage = await chatCompletion([
      { role: "system", content: CHAT_SYSTEM_PROMPT },
      ...messages.slice(-16).map((message) => ({
        role: message.role,
        content: message.content
      }))
    ]);

    return NextResponse.json({ assistantMessage, usedFallback: false });
  } catch (error) {
    return NextResponse.json(
      {
        assistantMessage: "连接失败，请稍后重试",
        error: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
