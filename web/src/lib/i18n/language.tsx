"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { LANG_COOKIE, LANG_COOKIE_MAX_AGE, inferLang, type Lang } from "./cookies";

/** 写入失败（禁用 Cookie）时静默降级，不抛错 */
export function writeLangCookie(lang: Lang): void {
  try {
    document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=${LANG_COOKIE_MAX_AGE}; samesite=lax`;
  } catch {
    // Cookie 被禁用：本次会话内仍即时生效，仅无法持久化
  }
}

export function readLangCookie(): Lang | undefined {
  if (typeof document === "undefined") return undefined;
  const pair = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${LANG_COOKIE}=`));
  if (!pair) return undefined;
  const value = pair.split("=")[1];
  return value === "zh" || value === "en" ? value : undefined;
}

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({
  initialLang,
  children,
}: {
  initialLang: Lang;
  children: ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  const setLang = useCallback((next: Lang) => {
    writeLangCookie(next);
    setLangState(next);
  }, []);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}

// 重新导出供客户端组件便捷使用
export { LANG_COOKIE, LANG_COOKIE_MAX_AGE, inferLang, type Lang } from "./cookies";
