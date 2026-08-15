export interface CityName {
  zh: string;
  en: string;
}

/** 后端契约：GET /api/destinations/hot?limit=8（字段不可随意变更，排序由数据源保证） */
export interface HotDestination {
  id: string;
  slug: string;
  cityName: CityName;
  coverImage: string;
  viewCount: number;
}

/** 浏览量展示格式：<1000 原样，≥1000 千分位缩写（k / 万） */
export function formatViewCount(count: number, lang: "zh" | "en"): string {
  if (count < 1000) return String(count);
  if (lang === "zh" && count >= 10000) return `${(count / 10000).toFixed(1)}万`;
  return `${(count / 1000).toFixed(1)}k`;
}
