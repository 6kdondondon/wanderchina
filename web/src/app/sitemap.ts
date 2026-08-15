import type { MetadataRoute } from "next";
import { MVP_CITIES } from "@/lib/cities";
import { buildSitemapEntries, siteBaseUrl } from "@/lib/seo";
import { fetchCityDetail } from "@/lib/data/city";

/**
 * GET /sitemap.xml:静态页 + 8 城攻略页 + 全部景点帖页。
 * 景点清单在构建期从后端获取;后端不可达时降级为仅城市页集合,保证 sitemap 永不失败。
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = MVP_CITIES.map((c) => c.slug);
  let attractionsByCity: Record<string, string[]> = {};
  try {
    const details = await Promise.all(
      slugs.map((slug) => fetchCityDetail(slug).catch(() => null)),
    );
    attractionsByCity = Object.fromEntries(
      slugs.map((slug, i) => [slug, details[i]?.attractions.map((a) => a.id) ?? []]),
    );
  } catch {
    // 后端不可达:仅静态页与城市页(降级不失败)
    attractionsByCity = {};
  }
  return buildSitemapEntries(slugs, attractionsByCity, siteBaseUrl());
}
