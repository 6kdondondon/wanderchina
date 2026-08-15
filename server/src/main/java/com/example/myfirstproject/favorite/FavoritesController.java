package com.example.myfirstproject.favorite;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.example.myfirstproject.auth.AuthController;

/** 收藏 API：城市/景点的收藏与取消、收藏列表查询 */
@RestController
@RequestMapping("/api/favorites")
public class FavoritesController {

    private final FavoritesService favoritesService;

    public FavoritesController(FavoritesService favoritesService) {
        this.favoritesService = favoritesService;
    }

    @PutMapping("/cities/{slug}")
    @ResponseStatus(HttpStatus.CREATED)
    public void favoriteCity(@PathVariable String slug, HttpServletRequest request) {
        Long userId = AuthController.getLoggedInUserId(request);
        favoritesService.favoriteCity(userId, slug);
    }

    @DeleteMapping("/cities/{slug}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unfavoriteCity(@PathVariable String slug, HttpServletRequest request) {
        Long userId = AuthController.getLoggedInUserId(request);
        favoritesService.unfavoriteCity(userId, slug);
    }

    @PutMapping("/attractions/{citySlug}/{attractionId}")
    @ResponseStatus(HttpStatus.CREATED)
    public void favoriteAttraction(
            @PathVariable String citySlug,
            @PathVariable String attractionId,
            HttpServletRequest request) {
        Long userId = AuthController.getLoggedInUserId(request);
        favoritesService.favoriteAttraction(userId, citySlug, attractionId);
    }

    @DeleteMapping("/attractions/{citySlug}/{attractionId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unfavoriteAttraction(
            @PathVariable String citySlug,
            @PathVariable String attractionId,
            HttpServletRequest request) {
        Long userId = AuthController.getLoggedInUserId(request);
        favoritesService.unfavoriteAttraction(userId, citySlug, attractionId);
    }

    @GetMapping
    public FavoritesResponse listFavorites(HttpServletRequest request) {
        Long userId = AuthController.getLoggedInUserId(request);
        return favoritesService.listFavorites(userId);
    }
}
