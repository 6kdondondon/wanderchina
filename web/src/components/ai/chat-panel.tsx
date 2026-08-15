"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import { useLanguage } from "@/lib/i18n/language";
import { dictionaries } from "@/lib/i18n/dictionaries";

interface ContextAttraction {
  id: string;
  name: { zh: string; en: string };
  image: string;
}

interface ContextCity {
  slug: string;
  cityName: { zh: string; en: string };
  coverImage: string;
  attractions: ContextAttraction[];
}

interface GuideCard {
  title: { zh: string; en: string };
  image: string;
  href: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  cards?: GuideCard[];
}

/** 回答文本与站内内容清单做确定性包含匹配，命中项生成跳转卡片（最多 4 张） */
function matchCards(text: string, cities: ContextCity[]): GuideCard[] {
  const cards: GuideCard[] = [];
  for (const city of cities) {
    if (text.includes(city.cityName.en) || text.includes(city.cityName.zh)) {
      cards.push({
        title: city.cityName,
        image: city.coverImage,
        href: `/guides/${city.slug}`,
      });
    }
    for (const attraction of city.attractions) {
      if (text.includes(attraction.name.en) || text.includes(attraction.name.zh)) {
        cards.push({
          title: attraction.name,
          image: attraction.image,
          href: `/guides/${city.slug}#attraction-${attraction.id}`,
        });
      }
    }
  }
  return cards.slice(0, 4);
}

/**
 * Markdown 规范化：LLM 输出常缺少空行，CommonMark 会把列表/标题挤进同一段落。
 * 按行扫描块类型（列表/标题/引用/普通/空行），类型变化处补空行，保证正确分段。
 */
function normalizeMarkdown(text: string): string {
  const lines = text.split("\n");
  const out: string[] = [];
  let prevBlock = "blank";
  for (const line of lines) {
    const trimmed = line.trim();
    let block: string;
    if (!trimmed) block = "blank";
    else if (/^[-*+]\s+/.test(trimmed)) block = "list";
    else if (/^\d+\.\s+/.test(trimmed)) block = "list";
    else if (/^#{1,6}\s+/.test(trimmed)) block = "title";
    else if (/^>\s?/.test(trimmed)) block = "quote";
    else block = "para";
    if (block !== "blank" && prevBlock !== "blank" && block !== prevBlock) {
      out.push("");
    }
    out.push(line);
    prevBlock = block;
  }
  return out.join("\n");
}

/**
 * AI 聊天面板（浮层与 /ai 页共用）：流式渲染、多轮对话、清空、错误重试、
 * 相关攻略跳转卡片（确定性匹配）。会话历史由后端 HttpSession 维持。
 */
export function ChatPanel() {
  const { lang, setLang } = useLanguage();
  const dict = dictionaries[lang];
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastQuestion, setLastQuestion] = useState<string | null>(null);
  const contextRef = useRef<ContextCity[]>([]);
  /** 当前进行中流的控制器：清空/新提问时中止旧流，防止已清空的列表被旧流追加 */
  const streamControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    fetch("/api/ai/context")
      .then((res) => res.json())
      .then((data: ContextCity[]) => {
        contextRef.current = data;
      })
      .catch(() => {});
  }, []);

  async function send(message: string) {
    if (!message.trim() || streaming) return;
    setError(null);
    setLastQuestion(message);
    setStreaming(true);
    setMessages((prev) => [...prev, { role: "user", content: message }]);
    setInput("");
    // 中止上一次未完成的流，避免旧流数据追加到新对话
    streamControllerRef.current?.abort();
    const controller = new AbortController();
    streamControllerRef.current = controller;
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        signal: controller.signal,
        body: JSON.stringify({ message, lang }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(body?.message ?? dict.aiChat.failed);
        setStreaming(false);
        return;
      }
      await consumeStream(res.body, message, controller);
    } catch {
      if (controller.signal.aborted) {
        // 主动中止：静默收尾
        setStreaming(false);
        return;
      }
      setError(dict.aiChat.failed);
      setStreaming(false);
    }
  }

  /** 解析 SSE 流：连续 data: 行按换行拼接为一个事件块；error 事件标记失败 */
  async function consumeStream(body: ReadableStream<Uint8Array> | null,
      userMessage: string, controller: AbortController) {
    if (!body) {
      setError(dict.aiChat.failed);
      setStreaming(false);
      return;
    }
    const reader = body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let answer = "";
    let failed = false;
    let sseDataLines: string[] = [];
    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    /** 事件块结束：把累积的 data 行拼接为一段增量 */
    function flushData() {
      if (sseDataLines.length === 0 || failed) {
        sseDataLines = [];
        return;
      }
      const chunk = sseDataLines.join("\n");
      sseDataLines = [];
      answer += chunk;
      appendToLastAssistant(chunk);
    }

    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let newline;
        while ((newline = buffer.indexOf("\n")) >= 0) {
          const rawLine = buffer.slice(0, newline);
          buffer = buffer.slice(newline + 1);
          const line = rawLine.trim();
          if (line === "") {
            // 空行 = SSE 事件块分隔符
            flushData();
          } else if (line.startsWith("event:error")) {
            failed = true;
          } else if (line.startsWith("data:")) {
            // 内容保留原文（含尾随空格），仅前缀判断用 trim 后的行
            sseDataLines.push(rawLine.slice(5));
          }
        }
      }
      flushData();
    } catch {
      if (controller.signal.aborted) {
        // 流被主动中止（清空对话/新提问）：静默收尾，不展示错误
        setStreaming(false);
        return;
      }
      failed = true;
    }
    if (failed) {
      setError(dict.aiChat.failed);
      setStreaming(false);
      return;
    }
    const cards = matchCards(answer, contextRef.current);
    setMessages((prev) => {
      if (prev.length === 0) return prev;
      const copy = [...prev];
      const last = { ...copy[copy.length - 1], content: answer, cards };
      copy[copy.length - 1] = last;
      return copy;
    });
    setStreaming(false);
  }

  function appendToLastAssistant(chunk: string) {
    setMessages((prev) => {
      if (prev.length === 0) return prev;
      const copy = [...prev];
      const last = { ...copy[copy.length - 1], content: copy[copy.length - 1].content + chunk };
      copy[copy.length - 1] = last;
      return copy;
    });
  }

  function clear() {
    // 中止进行中的流，防止旧流数据在清空后追加回列表
    streamControllerRef.current?.abort();
    streamControllerRef.current = null;
    setMessages([]);
    setError(null);
    setLastQuestion(null);
    fetch("/api/ai/chat/clear", { method: "POST", credentials: "include" }).catch(() => {});
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    void send(input);
  }

  return (
    <div className="flex h-full flex-col">
      {/* 面板内语言切换：切换后 UI 文案与 AI 回答语言同步切换 */}
      <div className="flex items-center justify-end gap-1 px-3 pt-2">
        <button
          data-testid="chat-lang-zh"
          type="button"
          onClick={() => setLang("zh")}
          aria-pressed={lang === "zh"}
          className={
            lang === "zh"
              ? "rounded-lg bg-brand px-2 py-1 text-xs font-medium text-white"
              : "rounded-lg px-2 py-1 text-xs text-text-secondary transition-colors hover:bg-surface-subtle hover:text-text-primary"
          }
        >
          中
        </button>
        <button
          data-testid="chat-lang-en"
          type="button"
          onClick={() => setLang("en")}
          aria-pressed={lang === "en"}
          className={
            lang === "en"
              ? "rounded-lg bg-brand px-2 py-1 text-xs font-medium text-white"
              : "rounded-lg px-2 py-1 text-xs text-text-secondary transition-colors hover:bg-surface-subtle hover:text-text-primary"
          }
        >
          EN
        </button>
      </div>

      {/* 消息列表 */}
      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {messages.length === 0 && (
          <div className="space-y-2 px-1 py-4">
            {dict.aiChat.examples.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => void send(example)}
                className="block w-full rounded-xl border border-border-subtle bg-surface-subtle px-3 py-2 text-left text-sm text-text-secondary transition-colors hover:bg-brand-soft hover:text-text-primary"
              >
                {example}
              </button>
            ))}
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={msg.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div
              className={
                msg.role === "user"
                  ? "max-w-[85%] rounded-2xl bg-brand-accent px-3 py-2 text-sm text-white"
                  : "max-w-[85%] space-y-2 rounded-2xl bg-surface-subtle px-3 py-2 text-sm text-text-primary"
              }
            >
              {msg.role === "assistant" ? (
                <div className="md-chat">
                  <ReactMarkdown remarkPlugins={[remarkBreaks]}>
                    {normalizeMarkdown(msg.content)}
                  </ReactMarkdown>
                </div>
              ) : (
                <p className="whitespace-pre-wrap">{msg.content}</p>
              )}
              {msg.cards && msg.cards.length > 0 && (
                <div className="space-y-2 pt-1">
                  <p className="text-xs font-medium text-text-secondary">{dict.aiChat.related}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {msg.cards.map((card) => (
                      <Link
                        key={card.href}
                        href={card.href}
                        className="group block overflow-hidden rounded-xl border border-border-subtle bg-surface transition-colors hover:border-brand"
                      >
                        <p className="truncate px-2 pt-2 text-xs font-medium text-text-primary">
                          {card.title[lang]}
                        </p>
                        <p className="px-2 pb-2 text-xs text-text-secondary">→</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {error && (
          <div data-testid="chat-error" className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">
            <span className="flex-1">{error}</span>
            <button
              data-testid="chat-retry"
              type="button"
              onClick={() => lastQuestion && void send(lastQuestion)}
              className="shrink-0 font-medium underline"
            >
              {dict.aiChat.retry}
            </button>
          </div>
        )}
      </div>

      {/* 输入区 */}
      <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-border-subtle p-3">
        <input
          data-testid="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={dict.aiChat.placeholder}
          maxLength={500}
          className="min-w-0 flex-1 rounded-xl border border-border-subtle bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none"
        />
        <button
          data-testid="chat-send"
          type="submit"
          disabled={!input.trim() || streaming}
          className="shrink-0 rounded-xl bg-brand-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-accent-strong disabled:opacity-50"
        >
          {dict.aiChat.send}
        </button>
        {messages.length > 0 && (
          <button
            data-testid="chat-clear"
            type="button"
            onClick={clear}
            className="shrink-0 rounded-xl px-2 py-2 text-xs text-text-secondary transition-colors hover:text-text-primary"
          >
            {dict.aiChat.clear}
          </button>
        )}
      </form>
    </div>
  );
}
