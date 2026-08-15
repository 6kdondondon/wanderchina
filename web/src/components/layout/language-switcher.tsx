"use client";

import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/language";
import { dictionaries } from "@/lib/i18n/dictionaries";

/** 语言切换器：zh ↔ en，写 Cookie 并触发 router.refresh 让服务端组件更新 */
export function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();
  const router = useRouter();

  function handleToggle() {
    const next = lang === "zh" ? "en" : "zh";
    setLang(next);
    router.refresh();
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      data-testid="lang-switcher"
      onClick={handleToggle}
      aria-label={dictionaries[lang].langSwitchLabel}
    >
      <Languages aria-hidden="true" />
      {dictionaries[lang].langSwitchLabel}
    </Button>
  );
}
