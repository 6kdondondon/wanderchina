package com.example.myfirstproject.ai;

import java.util.List;
import java.util.stream.Stream;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.asyncDispatch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * AI 问答 API 契约测试（MockMvc + Fake LLMClient + H2 测试 profile）。
 * 覆盖：流式 SSE、输入校验、限流、供应商错误、超时、清空对话。
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(AiChatApiTest.FakeLlmConfig.class)
@ExtendWith(OutputCaptureExtension.class)
class AiChatApiTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ChatRateLimiter rateLimiter;

    @BeforeEach
    void resetState() {
        FakeLlmClient.nextChunks = Stream.of("Hello", ", ", "world");
        FakeLlmClient.nextError = null;
        FakeLlmClient.lastMessages = null;
        rateLimiter.reset();
    }

    private MockHttpSession guestSession() {
        return new MockHttpSession();
    }

    private MockHttpSession userSession() {
        MockHttpSession session = new MockHttpSession();
        session.setAttribute("userId", 1L);
        return session;
    }

    private MvcResult startChat(MockHttpSession session, String message) throws Exception {
        return mockMvc.perform(post("/api/ai/chat")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"" + message + "\",\"lang\":\"en\"}"))
                .andExpect(request().asyncStarted())
                .andReturn();
    }

    // —— 流式问答 ——

    @Test
    void chatStreamsSseChunks() throws Exception {
        MvcResult result = startChat(guestSession(), "Best spots in Beijing?");

        mockMvc.perform(asyncDispatch(result))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.TEXT_EVENT_STREAM))
                .andExpect(content().string(containsString("Hello")))
                .andExpect(content().string(containsString("world")));
    }

    @Test
    void chatSendsSystemPromptWithLanguage() throws Exception {
        MvcResult result = startChat(guestSession(), "What to do in Chengdu?");

        mockMvc.perform(asyncDispatch(result))
                .andExpect(status().isOk());

        // system 消息为第一条，且语言提示按请求 lang=en 注入
        List<LlmMessage> messages = FakeLlmClient.lastMessages;
        org.junit.jupiter.api.Assertions.assertNotNull(messages, "Fake 应记录收到的消息");
        org.junit.jupiter.api.Assertions.assertEquals("system", messages.get(0).role());
        org.junit.jupiter.api.Assertions.assertTrue(
                messages.get(0).content().contains("en"), "system prompt 应包含语言指令");
    }

    @Test
    void systemPromptIndexUsesBilingualNamesOnly() throws Exception {
        MvcResult result = startChat(guestSession(), "Tell me about Beijing");

        mockMvc.perform(asyncDispatch(result))
                .andExpect(status().isOk());

        String system = FakeLlmClient.lastMessages.get(0).content();
        // 索引仅含双语名:城市双语名与景点双语名均在
        org.junit.jupiter.api.Assertions.assertTrue(
                system.contains("北京") && system.contains("Beijing"), "索引应含城市双语名");
        org.junit.jupiter.api.Assertions.assertTrue(
                system.contains("故宫") && system.contains("Forbidden City"), "索引应含景点双语名");
        // 索引不含城市简介长文本(beijing description 片段)
        org.junit.jupiter.api.Assertions.assertFalse(
                system.contains("胡同里藏着老北京的烟火气"), "索引不应含城市简介文本");
        org.junit.jupiter.api.Assertions.assertFalse(
                system.contains("六朝古都"), "索引不应含城市简介文本");
    }

    @Test
    void chatLogsTokenEstimateWithoutMessageBody(CapturedOutput output) throws Exception {
        MvcResult result = startChat(guestSession(), "Best spots in Beijing?");

        mockMvc.perform(asyncDispatch(result))
                .andExpect(status().isOk());

        // 成本日志:含 token 估算,不含用户消息正文
        String captured = output.getOut() + output.getErr();
        org.junit.jupiter.api.Assertions.assertTrue(
                captured.contains("inputTokens"), "应输出 token 估算日志");
        org.junit.jupiter.api.Assertions.assertFalse(
                captured.contains("Best spots in Beijing"), "日志不应包含用户消息正文");
    }

    // —— 输入校验 ——

    @Test
    void blankMessageReturns400() throws Exception {
        mockMvc.perform(post("/api/ai/chat")
                        .session(guestSession())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"  \",\"lang\":\"en\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"));
    }

    @Test
    void messageOver500CharsReturns400() throws Exception {
        String longMessage = "a".repeat(501);
        mockMvc.perform(post("/api/ai/chat")
                        .session(guestSession())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"" + longMessage + "\",\"lang\":\"en\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"));
    }

    // —— 限流 ——

    @Test
    void guestExceedsDailyLimitReturns429() throws Exception {
        // 测试 profile 中 guest 配额为 2：前两次放行，第三次 429
        mockMvc.perform(asyncDispatch(startChat(guestSession(), "one"))).andExpect(status().isOk());
        mockMvc.perform(asyncDispatch(startChat(guestSession(), "two"))).andExpect(status().isOk());

        mockMvc.perform(post("/api/ai/chat")
                        .session(guestSession())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"three\",\"lang\":\"en\"}"))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.code").value("RATE_LIMITED"));
    }

    @Test
    void loggedInUserGetsHigherQuota() throws Exception {
        // 测试 profile 中用户配额为 5：三次均放行（高于游客 2 次上限）
        for (int i = 0; i < 3; i++) {
            mockMvc.perform(asyncDispatch(startChat(userSession(), "q" + i)))
                    .andExpect(status().isOk());
        }
    }

    // —— 供应商错误与超时 ——

    @Test
    void supplierErrorReturns503() throws Exception {
        FakeLlmClient.nextError = new AiUnavailableException("supplier down");

        mockMvc.perform(post("/api/ai/chat")
                        .session(guestSession())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"hello\",\"lang\":\"en\"}"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.code").value("AI_UNAVAILABLE"));
    }

    @Test
    void supplierTimeoutReturns504() throws Exception {
        FakeLlmClient.nextError = new AiTimeoutException("timeout");

        mockMvc.perform(post("/api/ai/chat")
                        .session(guestSession())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"hello\",\"lang\":\"en\"}"))
                .andExpect(status().isGatewayTimeout())
                .andExpect(jsonPath("$.code").value("AI_TIMEOUT"));
    }

    // —— 跳转卡片匹配清单 ——

    @Test
    void contextReturnsCityAndAttractionIndex() throws Exception {
        mockMvc.perform(get("/api/ai/context"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].slug").exists())
                .andExpect(jsonPath("$[0].cityName.zh").exists())
                .andExpect(jsonPath("$[0].attractions").isArray())
                .andExpect(jsonPath("$[0].attractions[0].id").exists());
    }

    // —— 清空对话 ——

    @Test
    void clearResetsConversationHistory() throws Exception {
        MockHttpSession session = userSession();

        // 第一轮：system + user 共 2 条
        mockMvc.perform(asyncDispatch(startChat(session, "first"))).andExpect(status().isOk());
        org.junit.jupiter.api.Assertions.assertEquals(2, FakeLlmClient.lastMessages.size());

        // 第二轮：system + 2 条历史 + user 共 4 条
        mockMvc.perform(asyncDispatch(startChat(session, "second"))).andExpect(status().isOk());
        org.junit.jupiter.api.Assertions.assertEquals(4, FakeLlmClient.lastMessages.size());

        // 清空后：历史被重置，第三轮回到 2 条
        mockMvc.perform(post("/api/ai/chat/clear").session(session))
                .andExpect(status().isOk());

        mockMvc.perform(asyncDispatch(startChat(session, "third"))).andExpect(status().isOk());
        org.junit.jupiter.api.Assertions.assertEquals(2, FakeLlmClient.lastMessages.size());
    }

    // —— Fake 依赖注入 ——

    @TestConfiguration
    static class FakeLlmConfig {

        @Bean
        @Primary
        LLMClient fakeLlmClient() {
            return new FakeLlmClient();
        }
    }

    /** 测试替身：记录收到的消息并返回预置增量块，可配置抛错 */
    static class FakeLlmClient implements LLMClient {

        static Stream<String> nextChunks = Stream.of("Hello", "world");
        static RuntimeException nextError = null;
        static List<LlmMessage> lastMessages = null;

        @Override
        public Stream<String> chat(List<LlmMessage> messages) {
            lastMessages = List.copyOf(messages);
            if (nextError != null) {
                throw nextError;
            }
            return nextChunks;
        }
    }
}
