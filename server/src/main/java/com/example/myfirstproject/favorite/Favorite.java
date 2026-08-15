package com.example.myfirstproject.favorite;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

/**
 * 收藏实体：type 区分城市/景点，attractionId 仅景点收藏有值。
 * user_id + type + city_slug + attraction_id 联合唯一约束，天然幂等。
 */
@Entity
@Table(name = "favorites", uniqueConstraints = @UniqueConstraint(
        name = "uk_user_type_city_attraction",
        columnNames = {"user_id", "type", "city_slug", "attraction_id"}))
public class Favorite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false)
    private String type;

    @Column(name = "city_slug", nullable = false)
    private String citySlug;

    @Column(name = "attraction_id")
    private String attractionId;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected Favorite() {
    }

    public Favorite(Long userId, String type, String citySlug, String attractionId) {
        this.userId = userId;
        this.type = type;
        this.citySlug = citySlug;
        this.attractionId = attractionId;
    }

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public String getType() {
        return type;
    }

    public String getCitySlug() {
        return citySlug;
    }

    public String getAttractionId() {
        return attractionId;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
