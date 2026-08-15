package com.example.myfirstproject.favorite;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface FavoriteRepository extends JpaRepository<Favorite, Long> {

    List<Favorite> findByUserId(Long userId);

    Optional<Favorite> findByUserIdAndTypeAndCitySlugAndAttractionId(
            Long userId, String type, String citySlug, String attractionId);

    void deleteByUserIdAndTypeAndCitySlugAndAttractionId(
            Long userId, String type, String citySlug, String attractionId);
}
