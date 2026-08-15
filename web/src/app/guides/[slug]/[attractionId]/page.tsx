import type { Metadata } from "next";
import { cookies } from "next/headers";
import { LANG_COOKIE, inferLang, type Lang } from "@/lib/i18n/cookies";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { fetchAttractionPost, fetchCityDetail } from "@/lib/data/city";
import { postJsonLd } from "@/lib/seo";
import { PageContainer } from "@/components/layout/page-container";
import { PostArticle } from "@/components/guides/post-article";
import { GuideUnavailable } from "@/components/guides/guide-unavailable";

async function readInitialLang(): Promise<Lang> {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get(LANG_COOKIE)?.value;
  if (cookieLang === "zh" || cookieLang === "en") return cookieLang;
  return inferLang(null);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; attractionId: string }>;
}): Promise<Metadata> {
  const { slug, attractionId } = await params;
  try {
    const city = await fetchCityDetail(slug);
    const attraction = city.attractions.find((a) => a.id === attractionId);
    const name = attraction?.name.en ?? "Attraction";
    return {
      title: `${name} — ${city.cityName.en} | WanderChina`,
      description: attraction?.description.en ?? city.description.en,
    };
  } catch {
    return { title: "Attraction — WanderChina" };
  }
}

/** 独立景点帖页:/guides/<city-slug>/<attraction-id> —— 封面、双语正文、实用信息与来源 */
export default async function AttractionPostPage({
  params,
}: {
  params: Promise<{ slug: string; attractionId: string }>;
}) {
  const { slug, attractionId } = await params;
  const lang = await readInitialLang();
  const dict = dictionaries[lang];

  let city;
  let post;
  try {
    [city, post] = await Promise.all([fetchCityDetail(slug), fetchAttractionPost(slug, attractionId)]);
  } catch {
    return (
      <PageContainer className="flex flex-1 items-center justify-center py-20">
        <GuideUnavailable lang={lang} />
      </PageContainer>
    );
  }

  const attraction = city.attractions.find((a) => a.id === attractionId);
  if (!attraction) {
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
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(postJsonLd(attraction.name, city.cityName, post, city.slug, attraction.id, lang)),
        }}
      />
      <PostArticle
        name={attraction.name}
        image={attraction.image}
        post={post}
        citySlug={city.slug}
        cityName={city.cityName}
        lang={lang}
      />
      <p className="sr-only">{dict.posts.sourcesTitle}</p>
    </PageContainer>
  );
}
