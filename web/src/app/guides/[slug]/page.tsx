import type { Metadata } from "next";
import { cookies } from "next/headers";
import { LANG_COOKIE, inferLang, type Lang } from "@/lib/i18n/cookies";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { fetchCityDetail } from "@/lib/data/city";
import { formatViewCount } from "@/types/destination";
import { cityJsonLd } from "@/lib/seo";
import { PageContainer } from "@/components/layout/page-container";
import { AttractionCard } from "@/components/attractions/attraction-card";
import { GuideUnavailable } from "@/components/guides/guide-unavailable";
import { GuideSections } from "@/components/guides/guide-sections";
import { CoverImage } from "@/components/guides/cover-image";
import type { CityDetail } from "@/types/city";

async function readInitialLang(): Promise<Lang> {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get(LANG_COOKIE)?.value;
  if (cookieLang === "zh" || cookieLang === "en") return cookieLang;
  return inferLang(null);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const city = await fetchCityDetail(slug);
    return {
      title: `${city.cityName.en} — WanderChina`,
      description: city.description.en,
    };
  } catch {
    return { title: "City Guide — WanderChina" };
  }
}

/** 城市攻略页：封面 hero + 双语简介 + 景点卡网格；后端不可用时由 error 边界降级 */
export default async function GuideSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lang = await readInitialLang();
  const dict = dictionaries[lang];

  // 后端不可用/未知 slug 时渲染双语降级提示（服务端 fetch 抛错不依赖 error 边界）
  let city: CityDetail;
  try {
    city = await fetchCityDetail(slug);
  } catch {
    return (
      <PageContainer className="flex flex-1 items-center justify-center py-20">
        <GuideUnavailable lang={lang} />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="py-8 lg:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(cityJsonLd(city, lang)) }}
      />
      {/* 封面 hero */}
      <header className="relative h-[360px] w-full overflow-hidden rounded-3xl bg-brand-soft lg:h-[440px]">
        <CoverImage
          src={city.coverImage}
          alt={`${city.cityName[lang]}${dict.hotDestinations.coverAltSuffix}`}
          lang={lang}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 text-white lg:p-10">
          <p className="text-sm font-medium tracking-wide text-white/80">
            {city.cityName[lang] === city.cityName.zh ? city.cityName.en : city.cityName.zh}
          </p>
          <h1 className="mt-1 text-3xl font-bold lg:text-5xl">{city.cityName[lang]}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/90 lg:text-base">
            {city.description[lang]}
          </p>
          <p className="mt-3 text-sm text-white/70">
            {formatViewCount(city.viewCount, lang)} {dict.hotDestinations.viewCountSuffix}
          </p>
        </div>
      </header>

      {/* 景点网格 */}
      <section aria-labelledby="attractions-title" className="mt-10 lg:mt-14">
        <h2 id="attractions-title" className="mb-6 text-2xl font-bold text-text-primary lg:text-3xl">
          {dict.guides.attractionsTitle}
        </h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-6">
          {city.attractions.map((attraction) => (
            <AttractionCard key={attraction.id} attraction={attraction} lang={lang} citySlug={city.slug} />
          ))}
        </div>
      </section>

      {/* 攻略四板块（行程/交通/美食/实用信息） */}
      <div className="mt-10 lg:mt-14">
        <GuideSections guide={city.guide} lang={lang} />
      </div>
    </PageContainer>
  );
}
