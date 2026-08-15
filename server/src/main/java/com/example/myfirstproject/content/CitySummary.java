package com.example.myfirstproject.content;

/** 城市列表摘要（GET /api/cities 的响应元素）：slug、双语名、封面、双语一句话简介、viewCount */
public record CitySummary(
        String slug,
        Localized cityName,
        String coverImage,
        Localized description,
        long viewCount) {

    public static CitySummary from(City city) {
        return new CitySummary(city.slug(), city.cityName(), city.coverImage(), city.description(), city.viewCount());
    }
}
