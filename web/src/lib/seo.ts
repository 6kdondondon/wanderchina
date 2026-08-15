import type { AttractionPostDetail, CityDetail } from "@/types/city";
import type { CityName } from "@/types/destination";
import type { Lang } from "@/lib/i18n/cookies";

/** Sitemap 条目(与 Next MetadataRoute.Sitemap 兼容) */
export interface SitemapEntry {
  url: string;
  lastModified: Date;
}

/** 站点全量静态页面路径(不含帖页) */
const STATIC_PATHS = ["", "guides", "search", "ai", "community"];

/**
 * 构建 sitemap 条目:静态页 + 8 城攻略页 + 全部景点帖页。
 * 每项携带 lastModified(构建时间)。
 */
export function buildSitemapEntries(
  citySlugs: string[],
  attractionsByCity: Record<string, string[]>,
  baseUrl: string,
): SitemapEntry[] {
  const base = baseUrl.replace(/\/$/, "");
  const now = new Date();
  const entries: SitemapEntry[] = STATIC_PATHS.map((path) => ({
    url: path === "" ? `${base}/` : `${base}/${path}`,
    lastModified: now,
  }));
  for (const slug of citySlugs) {
    entries.push({ url: `${base}/guides/${slug}`, lastModified: now });
    for (const id of attractionsByCity[slug] ?? []) {
      entries.push({ url: `${base}/guides/${slug}/${id}`, lastModified: now });
    }
  }
  return entries;
}

/** 站点绝对基址(部署时用 SITE_URL 覆盖) */
export function siteBaseUrl(): string {
  return (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

const SITE_NAME = "WanderChina";

/** 首页 WebSite 结构化数据 */
export function siteJsonLd(lang: Lang): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    description:
      lang === "zh"
        ? "真实旅人的中国笔记 · 深度城市攻略 · 随时在线的 AI 旅行搭子"
        : "Real stories, in-depth city guides, and an AI travel companion for exploring China.",
    url: siteBaseUrl(),
    inLanguage: lang === "zh" ? "zh-CN" : "en",
  };
}

/** 城市攻略页 TouristDestination + TouristAttraction 结构化数据 */
export function cityJsonLd(city: CityDetail, lang: Lang): Record<string, unknown> {
  const base = siteBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name: city.cityName[lang],
    alternateName: [city.cityName.zh, city.cityName.en].filter(Boolean),
    description: city.description[lang],
    url: `${base}/guides/${city.slug}`,
    inLanguage: lang === "zh" ? "zh-CN" : "en",
    includesAttraction: city.attractions.map((a) => ({
      "@type": "TouristAttraction",
      name: a.name[lang],
      alternateName: [a.name.zh, a.name.en].filter(Boolean),
      description: a.description[lang],
      image: a.image,
      url: `${base}/guides/${city.slug}/${a.id}`,
    })),
  };
}

/** 景点帖页 Article 结构化数据 */
export function postJsonLd(
  name: CityName,
  cityName: CityName,
  post: AttractionPostDetail,
  citySlug: string,
  attractionId: string,
  lang: Lang,
): Record<string, unknown> {
  const base = siteBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: name[lang],
    alternateName: [name.zh, name.en].filter(Boolean),
    description: post.lead[lang],
    articleSection: cityName[lang],
    about: [cityName.zh, cityName.en].filter(Boolean),
    url: `${base}/guides/${citySlug}/${attractionId}`,
    inLanguage: lang === "zh" ? "zh-CN" : "en",
    datePublished: new Date().toISOString().slice(0, 10),
  };
}
