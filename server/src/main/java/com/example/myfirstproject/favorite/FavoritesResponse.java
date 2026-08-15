package com.example.myfirstproject.favorite;

import java.util.List;

/** 收藏列表响应体：按城市与景点分组 */
public record FavoritesResponse(List<CityItem> cities, List<AttractionItem> attractions) {
}
