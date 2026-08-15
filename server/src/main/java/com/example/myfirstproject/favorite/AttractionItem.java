package com.example.myfirstproject.favorite;

import com.example.myfirstproject.content.Attraction;
import com.example.myfirstproject.content.City;
import com.example.myfirstproject.content.Localized;

/** 收藏列表中的景点项：id、双语名、image、所属 citySlug 与双语城市名 */
public record AttractionItem(
        String id,
        Localized name,
        String image,
        String citySlug,
        Localized cityName) {

    public static AttractionItem of(City city, Attraction attraction) {
        return new AttractionItem(
                attraction.id(),
                attraction.name(),
                attraction.image(),
                city.slug(),
                city.cityName());
    }
}
