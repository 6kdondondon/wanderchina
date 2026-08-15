package com.example.myfirstproject.community;

import java.util.List;
import java.util.stream.Stream;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import com.example.myfirstproject.ai.AiUnavailableException;
import com.example.myfirstproject.ai.LLMClient;
import com.example.myfirstproject.ai.LlmMessage;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.assertj.core.api.Assertions.assertThat;

/**
 * 社区 API 契约测试(MockMvc + H2 + Fake 审核客户端)。
 * 契约来源:community-ugc spec(发帖先审后发、列表/详情/评论/举报、401/422/429/503)。
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(CommunityApiTest.FakeModerationConfig.class)
class CommunityApiTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private CommunityRateLimiter communityRateLimiter;

    @BeforeEach
    void resetState() {
        FakeModerationClient.nextOutput = "{\"approved\":true,\"reason\":\"\"}";
        FakeModerationClient.nextError = null;
        FakeModerationClient.translationOutput = "TRANSLATED TEXT";
        FakeModerationClient.translationError = null;
        communityRateLimiter.reset();
    }

    private MockHttpSession loginSession(String email) throws Exception {
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"nickname":"User","email":"%s","password":"secure1234"}
                        """.formatted(email)));
        return (MockHttpSession) mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"email":"%s","password":"secure1234"}
                        """.formatted(email)))
                .andExpect(status().isOk())
                .andReturn().getRequest().getSession();
    }

    private String postBody(String title, String content, String city) {
        return city == null
                ? "{\"title\":\"%s\",\"content\":\"%s\"}".formatted(title, content)
                : "{\"title\":\"%s\",\"content\":\"%s\",\"cityTopic\":\"%s\"}".formatted(title, content, city);
    }

    // —— 发帖 ——

    @Test
    void createPostReturns201WhenApproved() throws Exception {
        MockHttpSession session = loginSession("poster@test.com");

        mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(postBody("北京三日游分享", "第一天去了故宫。", "beijing")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.title").value("北京三日游分享"));
    }

    @Test
    void createPostWithoutLoginReturns401() throws Exception {
        mockMvc.perform(post("/api/community/posts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(postBody("标题", "正文", null)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void createPostPrecheckRejectedReturns422() throws Exception {
        MockHttpSession session = loginSession("precheck@test.com");

        mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(postBody("  ", "正文", null)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("MODERATION_REJECTED"));
    }

    @Test
    void createPostAiRejectedReturns422WithReason() throws Exception {
        FakeModerationClient.nextOutput = "{\"approved\":false,\"reason\":\"广告内容\"}";
        MockHttpSession session = loginSession("aijudge@test.com");

        mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(postBody("超值优惠", "全场特价促销", null)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("MODERATION_REJECTED"))
                .andExpect(jsonPath("$.message").value("广告内容"));
    }

    @Test
    void createPostSupplierDownReturns503() throws Exception {
        FakeModerationClient.nextError = new AiUnavailableException("down");
        MockHttpSession session = loginSession("down@test.com");

        mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(postBody("标题", "正文", null)))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.code").value("AI_UNAVAILABLE"));
    }

    @Test
    void createPostRateLimitedReturns429() throws Exception {
        MockHttpSession session = loginSession("flood@test.com");

        for (int i = 0; i < 3; i++) {
            mockMvc.perform(post("/api/community/posts").session(session)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(postBody("标题" + i, "正文", null)))
                    .andExpect(status().isCreated());
        }
        mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(postBody("超限", "正文", null)))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.code").value("RATE_LIMITED"));
    }

    // —— 列表与详情 ——

    @Test
    void listReturnsPublishedPostsInDescendingOrder() throws Exception {
        MockHttpSession session = loginSession("lister@test.com");
        mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(postBody("First", "content", "beijing")))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(postBody("Second", "content", "beijing")))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/community/posts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Second"))
                .andExpect(jsonPath("$[1].title").value("First"));
    }

    @Test
    void listFiltersByCityTopic() throws Exception {
        MockHttpSession session = loginSession("filter@test.com");
        mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(postBody("Beijing post", "content", "beijing")))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(postBody("Shanghai post", "content", "shanghai")))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/community/posts").param("city", "shanghai"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].title").value("Shanghai post"));
    }

    @Test
    void detailReturnsContentAndComments() throws Exception {
        MockHttpSession session = loginSession("detail@test.com");
        String body = mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(postBody("Detail post", "正文内容", "beijing")))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long postId = extractId(body);

        mockMvc.perform(post("/api/community/posts/" + postId + "/comments").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"content\":\"写得好\"}"))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/community/posts/" + postId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Detail post"))
                .andExpect(jsonPath("$.comments.length()").value(1))
                .andExpect(jsonPath("$.comments[0].content").value("写得好"));
    }

    @Test
    void hiddenOrMissingPostReturns404() throws Exception {
        mockMvc.perform(get("/api/community/posts/99999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("POST_NOT_FOUND"));
    }

    // —— 标签与图片 ——

    @Test
    void createPostWithTagsAndFilterByTag() throws Exception {
        MockHttpSession session = loginSession("tags@test.com");

        mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Tagged post\",\"content\":\"content\",\"cityTopic\":null,\"tags\":[\"美食\",\"避坑\"]}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.tags.length()").value(2))
                .andExpect(jsonPath("$.tags[0]").value("美食"));

        mockMvc.perform(get("/api/community/posts").param("tag", "避坑"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Tagged post"));

        mockMvc.perform(get("/api/community/posts").param("tag", "不存在的标签"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void createPostWithTooManyTagsReturns422() throws Exception {
        MockHttpSession session = loginSession("taglimit@test.com");

        mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Too many tags\",\"content\":\"content\",\"tags\":[\"a\",\"b\",\"c\",\"d\"]}"))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("MODERATION_REJECTED"));
    }

    @Test
    void uploadImageReturns201WithUrl() throws Exception {
        MockHttpSession session = loginSession("uploader@test.com");
        var image = new org.springframework.mock.web.MockMultipartFile(
                "file", "photo.png", "image/png", new byte[] {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 1, 2, 3});

        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .multipart("/api/community/images").file(image).session(session))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.url").value(org.hamcrest.Matchers.startsWith("/uploads/")));
    }

    @Test
    void uploadImageTooLargeReturns400() throws Exception {
        MockHttpSession session = loginSession("bigfile@test.com");
        var image = new org.springframework.mock.web.MockMultipartFile(
                "file", "big.jpg", "image/jpeg", new byte[3 * 1024 * 1024]);

        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .multipart("/api/community/images").file(image).session(session))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"));
    }

    @Test
    void uploadImageWithForgedFileHeaderReturns400() throws Exception {
        // 扩展名与 MIME 声明合法,但文件头不是任何受支持图片的 Magic Bytes
        MockHttpSession session = loginSession("forged@test.com");
        var image = new org.springframework.mock.web.MockMultipartFile(
                "file", "photo.png", "image/png", new byte[] {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12});

        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .multipart("/api/community/images").file(image).session(session))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"));
    }

    @Test
    void uploadImageWithoutLoginReturns401() throws Exception {
        var image = new org.springframework.mock.web.MockMultipartFile(
                "file", "photo.png", "image/png", new byte[] {1, 2, 3});

        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .multipart("/api/community/images").file(image))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    // —— 译文 ——

    @Test
    void chinesePostGetsEnglishTranslation() throws Exception {
        MockHttpSession session = loginSession("transzh@test.com");
        String body = mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(postBody("北京三日游", "故宫很棒。", "beijing")))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long postId = extractId(body);

        mockMvc.perform(get("/api/community/posts/" + postId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.translatedTitle").value("TRANSLATED TEXT"))
                .andExpect(jsonPath("$.translatedContent").value("TRANSLATED TEXT"));
    }

    @Test
    void englishPostGetsChineseTranslation() throws Exception {
        MockHttpSession session = loginSession("transen@test.com");
        String body = mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(postBody("Beijing in three days", "Great trip!", null)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long postId = extractId(body);

        mockMvc.perform(get("/api/community/posts/" + postId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.translatedTitle").value("TRANSLATED TEXT"));
    }

    @Test
    void commentGetsTranslation() throws Exception {
        MockHttpSession session = loginSession("transcomment@test.com");
        String body = mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(postBody("Post", "content", null)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long postId = extractId(body);

        mockMvc.perform(post("/api/community/posts/" + postId + "/comments").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"content\":\"写得好\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.translatedContent").value("TRANSLATED TEXT"));
    }

    @Test
    void translationFailureDegradesToNullButPostStillCreated() throws Exception {
        FakeModerationClient.translationError = new AiUnavailableException("down");
        MockHttpSession session = loginSession("transfail@test.com");
        String body = mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(postBody("北京三日游", "故宫很棒。", null)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long postId = extractId(body);

        mockMvc.perform(get("/api/community/posts/" + postId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.translatedTitle").doesNotExist())
                .andExpect(jsonPath("$.translatedContent").doesNotExist());
    }

    @Test
    void legacyPostGetsBackfilledTranslationOnDetailAccess() throws Exception {
        // 翻译故障期间发帖 → 无译文
        FakeModerationClient.translationError = new AiUnavailableException("down");
        MockHttpSession session = loginSession("backfill@test.com");
        String body = mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(postBody("北京三日游", "故宫很棒。", null)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long postId = extractId(body);

        // 翻译恢复后首次访问详情 → 懒补译并返回译文
        FakeModerationClient.translationError = null;
        mockMvc.perform(get("/api/community/posts/" + postId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.translatedTitle").value("TRANSLATED TEXT"))
                .andExpect(jsonPath("$.translatedContent").value("TRANSLATED TEXT"));

        // 再次访问仍有译文(已持久化)
        mockMvc.perform(get("/api/community/posts/" + postId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.translatedTitle").value("TRANSLATED TEXT"));
    }

    @Test
    void backfillFailureRespectsCooldown() throws Exception {
        // 翻译故障期间发帖 → 无译文
        FakeModerationClient.translationError = new AiUnavailableException("down");
        MockHttpSession session = loginSession("cooldown@test.com");
        String body = mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(postBody("北京三日游", "故宫很棒。", null)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long postId = extractId(body);
        int callsAfterCreate = FakeModerationClient.translationCalls.get();

        // 两次详情访问:第一次触发补译失败并进入冷却,第二次不应再调用翻译
        mockMvc.perform(get("/api/community/posts/" + postId)).andExpect(status().isOk());
        int callsAfterFirst = FakeModerationClient.translationCalls.get();
        assertThat(callsAfterFirst).isGreaterThan(callsAfterCreate);

        mockMvc.perform(get("/api/community/posts/" + postId)).andExpect(status().isOk());
        int callsAfterSecond = FakeModerationClient.translationCalls.get();
        assertThat(callsAfterSecond).isEqualTo(callsAfterFirst);
    }

    // —— 评论与举报 ——

    @Test
    void commentRejectedReturns422() throws Exception {
        MockHttpSession session = loginSession("commenter@test.com");
        String body = mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(postBody("Post", "content", null)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long postId = extractId(body);
        FakeModerationClient.nextOutput = "{\"approved\":false,\"reason\":\"辱骂\"}";

        mockMvc.perform(post("/api/community/posts/" + postId + "/comments").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"content\":\"坏话\"}"))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("MODERATION_REJECTED"));
    }

    @Test
    void reportHidesPostImmediately() throws Exception {
        MockHttpSession session = loginSession("reporter@test.com");
        String body = mockMvc.perform(post("/api/community/posts").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(postBody("Post to report", "content", null)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long postId = extractId(body);

        mockMvc.perform(post("/api/community/posts/" + postId + "/report").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"广告\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/community/posts/" + postId))
                .andExpect(status().isNotFound());
        mockMvc.perform(get("/api/community/posts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == " + postId + ")]").isEmpty());
    }

    private long extractId(String body) throws Exception {
        var mapper = new tools.jackson.databind.json.JsonMapper();
        return mapper.readTree(body).get("id").asLong();
    }

    @TestConfiguration
    static class FakeModerationConfig {
        @Bean
        @Primary
        LLMClient fakeModerationClient() {
            return new FakeModerationClient();
        }
    }

    /** 测试替身:按 system prompt 路由审核/翻译输出 */
    static class FakeModerationClient implements LLMClient {
        static String nextOutput = "{\"approved\":true,\"reason\":\"\"}";
        static RuntimeException nextError = null;
        static String translationOutput = "TRANSLATED TEXT";
        static RuntimeException translationError = null;
        static final java.util.concurrent.atomic.AtomicInteger translationCalls = new java.util.concurrent.atomic.AtomicInteger();

        @Override
        public Stream<String> chat(List<LlmMessage> messages) {
            String system = messages.isEmpty() ? "" : messages.get(0).content();
            if (system.contains("翻译")) {
                translationCalls.incrementAndGet();
                if (translationError != null) {
                    throw translationError;
                }
                return Stream.of(translationOutput);
            }
            if (nextError != null) {
                throw nextError;
            }
            return Stream.of(nextOutput);
        }
    }
}
