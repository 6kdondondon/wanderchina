import { cache } from "react";
import type { SearchResponse } from "@/types/search";

/** 与攻略页 city.ts 一致:服务端 fetch 直连后端绝对地址(rewrites 仅服务浏览器侧客户端请求) */
const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:8080";

/**
 * 搜索数据源:服务端 fetch(直连后端)。
 * 用 React cache 去重;失败时抛出异常,由搜索页降级处理。
 */
export const fetchSearch = cache(async (q: string): Promise<SearchResponse> => {
  const res = await fetch(`${API_BASE_URL}/api/search?q=${encodeURIComponent(q)}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`搜索接口请求失败: ${res.status}`);
  }
  return (await res.json()) as SearchResponse;
});
