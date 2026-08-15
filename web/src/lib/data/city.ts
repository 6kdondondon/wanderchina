import { cache } from "react";
import type { AttractionPostDetail, CityDetail, CitySummary } from "@/types/city";

/**
 * 服务端 fetch 不接受相对 URL（Node ERR_INVALID_URL），因此直连后端绝对地址：
 * dev 默认 http://localhost:8080，可通过 API_BASE_URL 覆盖（生产部署形态由后续提案处理）。
 * 浏览器侧的客户端请求（如首页热门卡）仍走 next.config.ts rewrites 同源代理。
 */
const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:8080";

export { API_BASE_URL };

/**
 * 城市详情数据源：服务端 fetch（直连后端）。
 * 用 React cache 去重，generateMetadata 与页面渲染共享同一次请求。
 * 失败时抛出异常，由攻略页 error 边界降级为双语提示。
 */
export const fetchCityDetail = cache(async (slug: string): Promise<CityDetail> => {
  const res = await fetch(`${API_BASE_URL}/api/cities/${encodeURIComponent(slug)}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`城市详情接口请求失败: ${res.status}`);
  }
  return (await res.json()) as CityDetail;
});

/** 城市列表数据源:服务端 fetch(直连后端),失败时抛出由列表页降级 */
export const fetchCityList = cache(async (): Promise<CitySummary[]> => {
  const res = await fetch(`${API_BASE_URL}/api/cities`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`城市列表接口请求失败: ${res.status}`);
  }
  return (await res.json()) as CitySummary[];
});

/** 景点帖子全文数据源:服务端 fetch(直连后端),失败时抛出由帖页降级 */
export const fetchAttractionPost = cache(
  async (slug: string, attractionId: string): Promise<AttractionPostDetail> => {
    const res = await fetch(
      `${API_BASE_URL}/api/cities/${encodeURIComponent(slug)}/attractions/${encodeURIComponent(attractionId)}`,
      { cache: "no-store" },
    );
    if (!res.ok) {
      throw new Error(`帖子详情接口请求失败: ${res.status}`);
    }
    return (await res.json()) as AttractionPostDetail;
  },
);
