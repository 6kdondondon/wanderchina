package com.example.myfirstproject.community;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import com.example.myfirstproject.user.User;

/** 社区帖子:标题 + Markdown 原文 + 城市话题;先审后发,举报即隐藏 */
@Entity
@Table(name = "community_posts")
public class CommunityPost {

    public enum Status {
        PUBLISHED,
        HIDDEN
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "author_id", nullable = false)
    private User author;

    @Column(nullable = false, length = 120)
    private String title;

    @Column(nullable = false, length = 5000)
    private String content;

    /** 译文字段(发布时自动生成;翻译失败为空) */
    @Column(name = "translated_title", length = 120)
    private String translatedTitle;

    @Column(name = "translated_content", length = 8000)
    private String translatedContent;

    /** 城市话题 slug(beijing 等,可空=不限定) */
    @Column(name = "city_topic", length = 32)
    private String cityTopic;

    /** 自定义标签,逗号分隔存储(前后各带逗号,便于精确 LIKE 匹配),可空 */
    @Column(length = 200)
    private String tags;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private Status status;

    /** 举报标记(兜底:举报即隐藏,待人工复核) */
    @Column(nullable = false)
    private boolean reported;

    @Column(name = "report_reason", length = 200)
    private String reportReason;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected CommunityPost() {
    }

    public CommunityPost(User author, String title, String content, String cityTopic, Instant createdAt) {
        this.author = author;
        this.title = title;
        this.content = content;
        this.cityTopic = cityTopic;
        this.status = Status.PUBLISHED;
        this.reported = false;
        this.createdAt = createdAt;
    }

    public CommunityPost(User author, String title, String content, String cityTopic, String tags, Instant createdAt) {
        this(author, title, content, cityTopic, createdAt);
        this.tags = tags;
    }

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    /** 举报兜底:立即隐藏并记录理由 */
    public void hide(String reason) {
        this.status = Status.HIDDEN;
        this.reported = true;
        this.reportReason = reason;
    }

    public Long getId() {
        return id;
    }

    public User getAuthor() {
        return author;
    }

    public String getTitle() {
        return title;
    }

    public String getContent() {
        return content;
    }

    public String getCityTopic() {
        return cityTopic;
    }

    public String getTags() {
        return tags;
    }

    public String getTranslatedTitle() {
        return translatedTitle;
    }

    public String getTranslatedContent() {
        return translatedContent;
    }

    /** 写入译文(发布时自动翻译) */
    public void setTranslation(String translatedTitle, String translatedContent) {
        this.translatedTitle = translatedTitle;
        this.translatedContent = translatedContent;
    }

    public Status getStatus() {
        return status;
    }

    public boolean isReported() {
        return reported;
    }

    public String getReportReason() {
        return reportReason;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
