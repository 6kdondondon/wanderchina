package com.example.myfirstproject.content;

/**
 * 热门城市摘要（GET /api/destinations/hot 的响应元素）。
 * 字段与前端 HotDestination 契约一致：id / slug / cityName / coverImage / viewCount。
 */
public record HotDestination(
        String id,
        String slug,
        Localized cityName,
        String coverImage,
        long viewCount) {

    public static HotDestination from(City city) {
        return new HotDestination(city.id(), city.slug(), city.cityName(), city.coverImage(), city.viewCount());
    }
}
