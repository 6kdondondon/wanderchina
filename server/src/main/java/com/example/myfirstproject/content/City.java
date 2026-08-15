package com.example.myfirstproject.content;

import java.util.List;

/** 城市（与前端 HotDestination 契约字段兼容的完整形态） */
public record City(
        String id,
        String slug,
        Localized cityName,
        String coverImage,
        Localized description,
        long viewCount,
        List<Attraction> attractions,
        Guide guide) {
}
