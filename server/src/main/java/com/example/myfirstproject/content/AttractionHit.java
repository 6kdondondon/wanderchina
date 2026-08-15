package com.example.myfirstproject.content;

/** 景点搜索结果:景点元数据 + 所属城市上下文(供锚点跳转) */
public record AttractionHit(
        String id,
        Localized name,
        String category,
        String image,
        String citySlug,
        Localized cityName) {

    public static AttractionHit of(City city, Attraction attraction) {
        return new AttractionHit(attraction.id(), attraction.name(), attraction.category(),
                attraction.image(), city.slug(), city.cityName());
    }
}
