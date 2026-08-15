import type { HotDestination } from "@/types/destination";

/**
 * 热门城市数据源（契约层隔离）：
 * dev 环境经 next.config.ts rewrites 代理到本地后端（http://localhost:8080），
 * 前端 fetch 相对路径即可；生产部署形态（NEXT_PUBLIC_API_BASE）由后续提案处理。
 * 失败时抛出异常，由调用方（HotDestinations）降级为错误/重试状态。
 */
export async function fetchHotDestinations(limit = 8): Promise<HotDestination[]> {
  const res = await fetch(`/api/destinations/hot?limit=${limit}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`热门城市接口请求失败: ${res.status}`);
  }
  return (await res.json()) as HotDestination[];
}

/*
 * 原种子 mock 数据（回滚参考）：
 * 后端不可用时可恢复为本地数据。恢复方式：删除上方 fetch 实现，
 * 取消下方注释并移除开头的 " * " 前缀。
 *
 * const MOCK_DATA: HotDestination[] = [
 *   {
 *     id: "dest-001", slug: "beijing", cityName: { zh: "北京", en: "Beijing" },
 *     coverImage: "https://images.unsplash.com/photo-1748180689500-3066301a942f?w=2400&q=85&auto=format&fit=crop",
 *     viewCount: 128_400,
 *   },
 *   { id: "dest-002", slug: "xian", cityName: { zh: "西安", en: "Xi'an" },
 *     coverImage: "https://images.unsplash.com/photo-1751453658451-dfcc78316d17?w=2400&q=85&auto=format&fit=crop",
 *     viewCount: 96_200 },
 *   { id: "dest-003", slug: "guilin", cityName: { zh: "桂林", en: "Guilin" },
 *     coverImage: "https://images.unsplash.com/photo-1528127269322-539801943592?w=2400&q=85&auto=format&fit=crop",
 *     viewCount: 87_500 },
 *   { id: "dest-004", slug: "chengdu", cityName: { zh: "成都", en: "Chengdu" },
 *     coverImage: "https://images.unsplash.com/photo-1527118732049-c88155f2107c?w=2400&q=85&auto=format&fit=crop",
 *     viewCount: 74_800 },
 *   { id: "dest-005", slug: "shanghai", cityName: { zh: "上海", en: "Shanghai" },
 *     coverImage: "https://images.unsplash.com/photo-1474181487882-5abf3f0ba6c2?w=2400&q=85&auto=format&fit=crop",
 *     viewCount: 69_300 },
 *   { id: "dest-006", slug: "hangzhou", cityName: { zh: "杭州", en: "Hangzhou" },
 *     coverImage: "https://images.unsplash.com/photo-1588252910189-9c9f5535646b?w=2400&q=85&auto=format&fit=crop",
 *     viewCount: 52_100 },
 *   { id: "dest-007", slug: "chongqing", cityName: { zh: "重庆", en: "Chongqing" },
 *     coverImage: "https://images.unsplash.com/photo-1771931548687-6ce04ce77bc4?w=2400&q=85&auto=format&fit=crop",
 *     viewCount: 47_900 },
 *   { id: "dest-008", slug: "suzhou", cityName: { zh: "苏州", en: "Suzhou" },
 *     coverImage: "https://images.unsplash.com/photo-1689825650048-55d2216868f7?w=2400&q=85&auto=format&fit=crop",
 *     viewCount: 38_600 },
 * ];
 *
 * 并在 fetchHotDestinations 中：模拟网络延迟 300ms（骨架屏）后返回
 * [...MOCK_DATA].sort((a, b) => b.viewCount - a.viewCount).slice(0, limit)
 */
