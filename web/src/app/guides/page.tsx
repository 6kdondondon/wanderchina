import type { Metadata } from "next";
import { cookies } from "next/headers";
import { LANG_COOKIE, inferLang, type Lang } from "@/lib/i18n/cookies";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { fetchCityList } from "@/lib/data/city";
import { PageContainer } from "@/components/layout/page-container";
import { GuidesList, GuidesListUnavailable } from "@/components/guides/guides-list";
import type { CitySummary } from "@/types/city";

export const metadata: Metadata = {
  title: "City Guides — WanderChina",
  description: "In-depth bilingual guides for 8 Chinese cities.",
};

async function readInitialLang(): Promise<Lang> {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get(LANG_COOKIE)?.value;
  if (cookieLang === "zh" || cookieLang === "en") return cookieLang;
  return inferLang(null);
}

/** 攻略列表页:8 城卡片网格(服务端 fetch,失败时双语降级 + 重试) */
export default async function GuidesPage() {
  const lang = await readInitialLang();
  const dict = dictionaries[lang];

  let cities: CitySummary[];
  try {
    cities = await fetchCityList();
  } catch {
    return (
      <PageContainer className="py-8 lg:py-12">
        <GuidesListUnavailable lang={lang} />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="py-8 lg:py-12">
      <h1 className="mb-8 text-2xl font-bold text-text-primary lg:text-3xl">{dict.guidesIndex.title}</h1>
      <GuidesList cities={cities} lang={lang} />
    </PageContainer>
  );
}
