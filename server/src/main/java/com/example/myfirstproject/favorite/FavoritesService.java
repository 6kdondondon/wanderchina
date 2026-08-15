package com.example.myfirstproject.favorite;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.example.myfirstproject.content.Attraction;
import com.example.myfirstproject.content.City;
import com.example.myfirstproject.content.CityNotFoundException;
import com.example.myfirstproject.content.ContentService;

/** 收藏服务：校验内容存在性 → 增删查收藏 */
@Service
public class FavoritesService {

    private final FavoriteRepository favoriteRepository;
    private final ContentService contentService;

    public FavoritesService(FavoriteRepository favoriteRepository, ContentService contentService) {
        this.favoriteRepository = favoriteRepository;
        this.contentService = contentService;
    }

    /** 收藏城市（幂等） */
    public void favoriteCity(Long userId, String slug) {
        City city = contentService.findBySlug(slug)
                .orElseThrow(() -> new CityNotFoundException(slug));
        Optional<Favorite> existing = favoriteRepository
                .findByUserIdAndTypeAndCitySlugAndAttractionId(userId, "city", slug, null);
        if (existing.isEmpty()) {
            favoriteRepository.save(new Favorite(userId, "city", slug, null));
        }
    }

    /** 取消收藏城市（幂等） */
    public void unfavoriteCity(Long userId, String slug) {
        favoriteRepository.findByUserIdAndTypeAndCitySlugAndAttractionId(userId, "city", slug, null)
                .ifPresent(favoriteRepository::delete);
    }

    /** 收藏景点（幂等） */
    public void favoriteAttraction(Long userId, String citySlug, String attractionId) {
        City city = contentService.findBySlug(citySlug)
                .orElseThrow(() -> new CityNotFoundException(citySlug));
        Attraction attraction = findAttraction(city, attractionId);
        Optional<Favorite> existing = favoriteRepository
                .findByUserIdAndTypeAndCitySlugAndAttractionId(userId, "attraction", citySlug, attractionId);
        if (existing.isEmpty()) {
            favoriteRepository.save(new Favorite(userId, "attraction", citySlug, attractionId));
        }
    }

    /** 取消收藏景点（幂等） */
    public void unfavoriteAttraction(Long userId, String citySlug, String attractionId) {
        favoriteRepository.findByUserIdAndTypeAndCitySlugAndAttractionId(userId, "attraction", citySlug, attractionId)
                .ifPresent(favoriteRepository::delete);
    }

    /** 查询收藏列表，按城市与景点分组，携带展示元数据 */
    public FavoritesResponse listFavorites(Long userId) {
        List<Favorite> favorites = favoriteRepository.findByUserId(userId);

        List<CityItem> cities = new ArrayList<>();
        List<AttractionItem> attractions = new ArrayList<>();

        for (Favorite fav : favorites) {
            if ("city".equals(fav.getType())) {
                contentService.findBySlug(fav.getCitySlug()).ifPresent(city ->
                        cities.add(CityItem.from(city)));
            } else if ("attraction".equals(fav.getType())) {
                contentService.findBySlug(fav.getCitySlug()).ifPresent(city -> {
                    Attraction att = findAttractionOrNull(city, fav.getAttractionId());
                    if (att != null) {
                        attractions.add(AttractionItem.of(city, att));
                    }
                });
            }
        }

        return new FavoritesResponse(cities, attractions);
    }

    private Attraction findAttraction(City city, String attractionId) {
        return city.attractions().stream()
                .filter(a -> a.id().equals(attractionId))
                .findFirst()
                .orElseThrow(() -> new AttractionNotFoundException(attractionId));
    }

    private Attraction findAttractionOrNull(City city, String attractionId) {
        return city.attractions().stream()
                .filter(a -> a.id().equals(attractionId))
                .findFirst()
                .orElse(null);
    }
}
