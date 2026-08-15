import type { CityName } from "./destination";

/** 景点搜索结果(后端契约):景点元数据 + 所属城市上下文 */
export interface AttractionHit {
  id: string;
  name: CityName;
  category: string;
  image: string;
  citySlug: string;
  cityName: CityName;
}

/** 攻略条目搜索结果:所属城市 + 板块标识(供板块锚点跳转) */
export interface GuideEntryHit {
  citySlug: string;
  cityName: CityName;
  section: "itinerary" | "transport" | "food" | "practical";
  label: CityName;
  detail: CityName;
}

/** 搜索结果(后端契约:GET /api/search 响应体) */
export interface SearchResponse {
  cities: {
    id: string;
    slug: string;
    cityName: CityName;
    coverImage: string;
    viewCount: number;
  }[];
  attractions: AttractionHit[];
  guideEntries: GuideEntryHit[];
}

/** 攻略板块标识 → 锚点 hash */
export function sectionAnchor(section: GuideEntryHit["section"]): string {
  return `guide-${section}`;
}
