package com.example.myfirstproject.community;

import java.time.Instant;
import java.util.List;

import com.example.myfirstproject.user.User;

/** 社区 API 请求/响应 DTO 与领域模型转换 */
final class CommunityDtos {

    private CommunityDtos() {
    }

    record CreatePostRequest(String title, String content, String cityTopic, List<String> tags) {
    }

    record PostSummaryResponse(Long id, String title, String authorNickname, String cityTopic,
            List<String> tags, Instant createdAt, String excerpt) {

        static PostSummaryResponse from(CommunityPost post) {
            String excerpt = post.getContent().length() > 120
                    ? post.getContent().substring(0, 120) + "…"
                    : post.getContent();
            return new PostSummaryResponse(post.getId(), post.getTitle(),
                    post.getAuthor().getNickname(), post.getCityTopic(), parseTags(post.getTags()),
                    post.getCreatedAt(), excerpt);
        }
    }

    record PostDetailResponse(Long id, String title, String content, String authorNickname,
            String cityTopic, List<String> tags, Instant createdAt,
            String translatedTitle, String translatedContent, List<CommentResponse> comments) {
    }

    record CommentResponse(Long id, String content, String authorNickname, Instant createdAt,
            String translatedContent) {

        static CommentResponse from(Comment comment) {
            return new CommentResponse(comment.getId(), comment.getContent(),
                    comment.getAuthor().getNickname(), comment.getCreatedAt(),
                    comment.getTranslatedContent());
        }
    }

    record CreateCommentRequest(String content) {
    }

    record ReportRequest(String reason) {
    }

    static String nicknameOf(User user) {
        return user.getNickname();
    }

    /** 解析逗号包裹存储的标签串为数组(空/未设置 → 空列表) */
    static List<String> parseTags(String raw) {
        if (raw == null || raw.isBlank()) {
            return List.of();
        }
        return java.util.Arrays.stream(raw.split(","))
                .map(String::trim)
                .filter(tag -> !tag.isEmpty())
                .toList();
    }
}
