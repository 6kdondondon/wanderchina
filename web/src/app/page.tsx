import { cookies } from "next/headers";
import { LANG_COOKIE, inferLang, type Lang } from "@/lib/i18n/cookies";
import { HeroSection } from "@/components/hero/hero-section";
import { FeatureNav } from "@/components/feature-nav/feature-nav";
import { CityGrid } from "@/components/city-grid/city-grid";
import { HotDestinations } from "@/components/hot-destinations/hot-destinations";
import { PageContainer } from "@/components/layout/page-container";
import { siteJsonLd } from "@/lib/seo";

async function readInitialLang(): Promise<Lang> {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get(LANG_COOKIE)?.value;
  if (cookieLang === "zh" || cookieLang === "en") return cookieLang;
  return inferLang(null);
}

export default async function HomePage() {
  const lang = await readInitialLang();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd(lang)) }}
      />
      {/* 1. Hero 区:背景主视觉 + 标语 + 搜索框 */}
      <HeroSection lang={lang} />

      <PageContainer>
        {/* 2. 功能导航卡：社区 → 攻略 → AI */}
        <FeatureNav lang={lang} />

        {/* 3. 城市快速入口：8 城网格 */}
        <CityGrid lang={lang} />

        {/* 4. 热门城市卡（客户端状态机） */}
        <HotDestinations />
      </PageContainer>
    </>
  );
}
