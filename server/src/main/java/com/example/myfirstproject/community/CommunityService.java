package com.example.myfirstproject.community;

import java.time.Instant;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.myfirstproject.ai.RateLimitedException;
import com.example.myfirstproject.community.CommunityDtos.CommentResponse;
import com.example.myfirstproject.community.CommunityDtos.CreateCommentRequest;
import com.example.myfirstproject.community.CommunityDtos.CreatePostRequest;
import com.example.myfirstproject.community.CommunityDtos.PostDetailResponse;
import com.example.myfirstproject.community.CommunityDtos.PostSummaryResponse;
import com.example.myfirstproject.user.User;
import com.example.myfirstproject.user.UserRepository;

/**
 * 社区服务:发帖/评论先审后发(本地预检 → AI 审核),列表时间倒序与话题筛选,
 * 举报即隐藏。发帖 3 篇/时、评论 10 条/时、举报 10 次/时(内存限流)。
 */
@Service
public class CommunityService {

    private static final int POSTS_PER_HOUR = 3;
    private static final int COMMENTS_PER_HOUR = 10;
    private static final int REPORTS_PER_HOUR = 10;
    private static final int IMAGES_PER_HOUR = 10;
    private static final int MAX_TAGS = 3;
    private static final int MAX_TAG_LENGTH = 20;

    private final CommunityPostRepository postRepository;
    private final CommentRepository commentRepository;
    private final UserRepository userRepository;
    private final AiModerationService moderationService;
    private final TranslationService translationService;
    private final CommunityRateLimiter rateLimiter;

    public CommunityService(CommunityPostRepository postRepository, CommentRepository commentRepository,
            UserRepository userRepository, AiModerationService moderationService,
            TranslationService translationService, CommunityRateLimiter rateLimiter) {
        this.postRepository = postRepository;
        this.commentRepository = commentRepository;
        this.userRepository = userRepository;
        this.moderationService = moderationService;
        this.translationService = translationService;
        this.rateLimiter = rateLimiter;
    }

    /** 发帖:限流 → 标签规范化 → 审核(先审后发)→ 保存 → 发布时自动翻译(失败降级) */
    @Transactional
    public PostSummaryResponse createPost(Long userId, CreatePostRequest request) {
        if (!rateLimiter.tryAcquire("u" + userId, "post", POSTS_PER_HOUR)) {
            throw new RateLimitedException("发帖过于频繁,请稍后再试");
        }
        User author = requireUser(userId);
        List<String> tags = normalizeTags(request.tags());
        ModerationResult result = moderationService.moderate(request.title(), request.content(), tags);
        if (!result.approved()) {
            throw new ModerationRejectedException(result.reason());
        }
        String title = request.title().trim();
        String content = request.content().trim();
        CommunityPost post = new CommunityPost(
                author, title, content, normalizeCity(request.cityTopic()), joinTags(tags), Instant.now());
        // 发布时自动翻译:标题与正文各一次调用;失败降级为无译文,不阻断发布
        String translatedTitle = translationService.translateToOtherLanguage(title);
        String translatedContent = translationService.translateToOtherLanguage(content);
        if (translatedTitle != null && translatedContent != null) {
            post.setTranslation(translatedTitle, translatedContent);
        }
        return PostSummaryResponse.from(postRepository.save(post));
    }

    /** 已发布帖子列表:时间倒序;可选城市话题或自定义标签筛选 */
    @Transactional(readOnly = true)
    public List<PostSummaryResponse> listPosts(String city, String tag) {
        List<CommunityPost> posts;
        String topic = normalizeCity(city);
        String tagKey = tag == null || tag.isBlank() ? null : "," + tag.trim() + ",";
        if (tagKey != null) {
            posts = postRepository.findByStatusAndTagsContainingOrderByCreatedAtDesc(
                    CommunityPost.Status.PUBLISHED, tagKey);
        } else if (topic != null) {
            posts = postRepository.findByStatusAndCityTopicOrderByCreatedAtDesc(
                    CommunityPost.Status.PUBLISHED, topic);
        } else {
            posts = postRepository.findByStatusOrderByCreatedAtDesc(CommunityPost.Status.PUBLISHED);
        }
        return posts.stream().map(PostSummaryResponse::from).toList();
    }

    /** 帖子详情 + 评论(时间正序);已隐藏/不存在 404。存量无译文内容懒补译(失败 10 分钟冷却) */
    @Transactional
    public PostDetailResponse postDetail(Long postId) {
        CommunityPost post = requirePublished(postId);
        backfillPostTranslation(post);
        List<Comment> commentEntities = commentRepository.findByPostOrderByCreatedAtAsc(post);
        for (Comment commentEntity : commentEntities) {
            backfillCommentTranslation(commentEntity);
        }
        List<CommentResponse> comments = commentEntities.stream()
                .map(CommentResponse::from).toList();
        return new PostDetailResponse(post.getId(), post.getTitle(), post.getContent(),
                post.getAuthor().getNickname(), post.getCityTopic(),
                CommunityDtos.parseTags(post.getTags()), post.getCreatedAt(),
                post.getTranslatedTitle(), post.getTranslatedContent(), comments);
    }

    /** 评论:限流 → 帖子存在校验 → 审核 → 保存 → 发布时自动翻译(失败降级) */
    @Transactional
    public CommentResponse addComment(Long userId, Long postId, CreateCommentRequest request) {
        if (!rateLimiter.tryAcquire("u" + userId, "comment", COMMENTS_PER_HOUR)) {
            throw new RateLimitedException("评论过于频繁,请稍后再试");
        }
        User author = requireUser(userId);
        CommunityPost post = requirePublished(postId);
        String content = request.content().trim();
        ModerationResult result = moderationService.moderate("评论", content);
        if (!result.approved()) {
            throw new ModerationRejectedException(result.reason());
        }
        Comment comment = new Comment(post, author, content, Instant.now());
        String translated = translationService.translateToOtherLanguage(content);
        if (translated != null) {
            comment.setTranslation(translated);
        }
        return CommentResponse.from(commentRepository.save(comment));
    }

    /** 举报:限流 → 帖子立即隐藏并标记复核 */
    @Transactional
    public void report(Long userId, Long postId, String reason) {
        if (!rateLimiter.tryAcquire("u" + userId, "report", REPORTS_PER_HOUR)) {
            throw new RateLimitedException("举报过于频繁,请稍后再试");
        }
        requireUser(userId);
        CommunityPost post = requirePublished(postId);
        post.hide(reason == null || reason.isBlank() ? "被举报" : reason.trim());
        postRepository.save(post);
    }

    private CommunityPost requirePublished(Long postId) {
        CommunityPost post = postRepository.findById(postId).orElse(null);
        if (post == null || post.getStatus() != CommunityPost.Status.PUBLISHED) {
            throw new PostNotFoundException(postId);
        }
        return post;
    }

    private User requireUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new com.example.myfirstproject.auth.UnauthorizedException("用户不存在"));
    }

    /** 城市话题规范化:空白视为 null(不限定);未知 slug 宽容保留原值 */
    private String normalizeCity(String city) {
        if (city == null || city.isBlank()) {
            return null;
        }
        return city.trim();
    }

    /** 自定义标签规范化:trim、去重、过滤空白;数量>3 或单个>20 字符即拒绝 */
    private List<String> normalizeTags(List<String> rawTags) {
        if (rawTags == null || rawTags.isEmpty()) {
            return List.of();
        }
        List<String> tags = rawTags.stream()
                .map(String::trim)
                .filter(tag -> !tag.isEmpty())
                .distinct()
                .toList();
        if (tags.size() > MAX_TAGS) {
            throw new ModerationRejectedException("标签数量不能超过 " + MAX_TAGS + " 个");
        }
        for (String tag : tags) {
            if (tag.length() > MAX_TAG_LENGTH) {
                throw new ModerationRejectedException("单个标签不能超过 " + MAX_TAG_LENGTH + " 字符");
            }
        }
        return tags;
    }

    /** 标签存储格式:前后带逗号包裹,便于 LIKE 精确匹配 */
    private String joinTags(List<String> tags) {
        return tags.isEmpty() ? null : "," + String.join(",", tags) + ",";
    }

    /** 存量帖子懒补译:译文字段为空且不在冷却期时补译并保存;失败记录冷却 */
    private void backfillPostTranslation(CommunityPost post) {
        if (post.getTranslatedTitle() != null || post.getTranslatedContent() != null) {
            return;
        }
        String key = "p" + post.getId();
        if (!coolUntil(key)) {
            String translatedTitle = translationService.translateToOtherLanguage(post.getTitle());
            String translatedContent = translationService.translateToOtherLanguage(post.getContent());
            if (translatedTitle != null && translatedContent != null) {
                post.setTranslation(translatedTitle, translatedContent);
                postRepository.save(post);
            } else {
                setCooldown(key);
            }
        }
    }

    /** 存量评论懒补译:同上 */
    private void backfillCommentTranslation(Comment comment) {
        if (comment.getTranslatedContent() != null) {
            return;
        }
        String key = "c" + comment.getId();
        if (!coolUntil(key)) {
            String translated = translationService.translateToOtherLanguage(comment.getContent());
            if (translated != null) {
                comment.setTranslation(translated);
                commentRepository.save(comment);
            } else {
                setCooldown(key);
            }
        }
    }

    /** 内存冷却标记:补译失败后 10 分钟内不重试(防止供应商故障期间反复无效调用) */
    private final java.util.concurrent.ConcurrentHashMap<String, Instant> cooldownUntil = new java.util.concurrent.ConcurrentHashMap<>();

    private boolean coolUntil(String key) {
        Instant until = cooldownUntil.get(key);
        return until != null && Instant.now().isBefore(until);
    }

    private void setCooldown(String key) {
        cooldownUntil.put(key, Instant.now().plusSeconds(600));
    }
}
