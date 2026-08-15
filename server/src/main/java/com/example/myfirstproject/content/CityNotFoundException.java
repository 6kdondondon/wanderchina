package com.example.myfirstproject.content;

/** 请求的城市 slug 未收录（映射为 404 + CITY_NOT_FOUND） */
public class CityNotFoundException extends RuntimeException {

    private final String slug;

    public CityNotFoundException(String slug) {
        super("城市未收录: " + slug);
        this.slug = slug;
    }

    public String slug() {
        return slug;
    }
}
