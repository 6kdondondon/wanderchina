import type { Metadata } from "next";
import { cookies } from "next/headers";
import { LANG_COOKIE, inferLang, type Lang } from "@/lib/i18n/cookies";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { PageContainer } from "@/components/layout/page-container";
import { LanguageProvider } from "@/lib/i18n/language";
import { ChatPanel } from "@/components/ai/chat-panel";

export const metadata: Metadata = {
  title: "AI 助手 — WanderChina",
};

async function readInitialLang(): Promise<Lang> {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get(LANG_COOKIE)?.value;
  if (cookieLang === "zh" || cookieLang === "en") return cookieLang;
  return inferLang(null);
}

export default async function AIPage() {
  const lang = await readInitialLang();
  const dict = dictionaries[lang];

  return (
    <PageContainer className="flex flex-1 flex-col py-8">
      <h1 className="mb-4 text-2xl font-bold text-text-primary lg:text-3xl">
        {dict.aiEntry.title}
      </h1>
      <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-border-subtle bg-surface shadow-sm">
        <LanguageProvider initialLang={lang}>
          <ChatPanel />
        </LanguageProvider>
      </div>
    </PageContainer>
  );
}
