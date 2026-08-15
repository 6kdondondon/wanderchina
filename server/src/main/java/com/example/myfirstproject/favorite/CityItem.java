package com.example.myfirstproject.favorite;

import com.example.myfirstproject.content.City;
import com.example.myfirstproject.content.Localized;

/** 收藏列表中的城市项：slug、双语名、coverImage */
public record CityItem(String slug, Localized cityName, String coverImage) {

    public static CityItem from(City city) {
        return new CityItem(city.slug(), city.cityName(), city.coverImage());
    }
}
