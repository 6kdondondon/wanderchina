"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/language";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { ChatPanel } from "@/components/ai/chat-panel";

/**
 * AI 助手悬浮入口：视口右下角固定（金山金），唤起聊天浮层（内嵌 ChatPanel）；
 * 关闭：关闭钮 / 遮罩 / Esc；焦点管理：开→关闭钮，关→按钮。
 */
export function AIAssistantEntry() {
  const { lang } = useLanguage();
  const dict = dictionaries[lang];
  const [open, setOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);

  function openPanel() {
    setOpen(true);
  }

  function closePanel() {
    setOpen(false);
  }

  useEffect(() => {
    if (open) {
      closeButtonRef.current?.focus();
    } else {
      toggleButtonRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closePanel();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      {/* 遮罩 */}
      {open && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-slate-900/30"
          onClick={closePanel}
        />
      )}
      {/* 悬浮按钮 */}
      <Button
        ref={toggleButtonRef}
        type="button"
        data-testid="ai-assistant-button"
        aria-label={dict.aiEntry.open}
        aria-expanded={open}
        onClick={open ? closePanel : openPanel}
        className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-50 flex size-12 rounded-full bg-brand-accent text-white shadow-md transition-transform hover:scale-105 hover:bg-brand-accent-strong lg:bottom-6 lg:right-6 lg:size-14"
      >
        <Sparkles aria-hidden="true" className="size-6" />
      </Button>
      {/* 聊天浮层 */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={dict.aiEntry.title}
          className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-50 flex h-[min(70vh,30rem)] w-[calc(100vw-2rem)] max-w-96 flex-col overflow-hidden rounded-2xl bg-surface shadow-lg lg:bottom-24 lg:right-6"
        >
          <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
            <h2 className="text-base font-semibold text-text-primary">{dict.aiEntry.title}</h2>
            <Button
              ref={closeButtonRef}
              type="button"
              variant="ghost"
              size="icon"
              aria-label={dict.aiEntry.close}
              onClick={closePanel}
              className="size-8"
            >
              <X aria-hidden="true" className="size-4" />
            </Button>
          </div>
          <div className="min-h-0 flex-1">
            <ChatPanel />
          </div>
        </div>
      )}
    </>
  );
}
