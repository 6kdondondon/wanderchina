package com.example.myfirstproject.ai;

import java.util.List;

import com.example.myfirstproject.content.City;
import com.example.myfirstproject.content.Localized;

/** AI 跳转卡片匹配清单：城市与景点双语名 + 展示图（GET /api/ai/context 响应元素） */
public record AiContextCity(
        String slug,
        Localized cityName,
        String coverImage,
        List<AiContextAttraction> attractions) {

    public static AiContextCity from(City city) {
        List<AiContextAttraction> attractions = city.attractions().stream()
                .map(a -> new AiContextAttraction(a.id(), a.name(), a.image()))
                .toList();
        return new AiContextCity(city.slug(), city.cityName(), city.coverImage(), attractions);
    }
}
