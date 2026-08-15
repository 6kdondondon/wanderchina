import type { Metadata } from "next";
import { cookies } from "next/headers";
import { LANG_COOKIE, inferLang, type Lang } from "@/lib/i18n/cookies";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { PageContainer } from "@/components/layout/page-container";

export const metadata: Metadata = {
  title: "旅游社区 — WanderChina",
};

async function readInitialLang(): Promise<Lang> {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get(LANG_COOKIE)?.value;
  if (cookieLang === "zh" || cookieLang === "en") return cookieLang;
  return inferLang(null);
}

export default async function CommunityPage() {
  const lang = await readInitialLang();
  const dict = dictionaries[lang];

  return (
    <PageContainer className="flex flex-1 items-center justify-center py-20">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-text-primary lg:text-4xl">
          {dict.featureNav.community.title}
        </h1>
        <p className="mt-4 text-text-secondary">{dict.comingSoon}</p>
      </div>
    </PageContainer>
  );
}
