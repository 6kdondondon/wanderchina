package com.example.myfirstproject.favorite;

public class AttractionNotFoundException extends RuntimeException {
    private final String attractionId;

    public AttractionNotFoundException(String attractionId) {
        super("景点不存在: " + attractionId);
        this.attractionId = attractionId;
    }

    public String attractionId() {
        return attractionId;
    }
}
