package com.example.myfirstproject.ai;

import java.io.IOException;
import java.util.Iterator;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Stream;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import com.example.myfirstproject.content.ContentService;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

/**
 * AI 问答 API：POST /api/ai/chat 流式（SSE）问答、POST /api/ai/chat/clear 清空对话。
 * 限流与输入校验失败走同步错误体；连接成功后增量块以 SSE 推送，流中途失败发 error 事件。
 */
@RestController
@RequestMapping("/api/ai")
public class AiChatController {

    /** 会话中的登录用户 ID 属性名，与 AuthController 保持一致 */
    private static final String SESSION_USER_ID = "userId";

    private static final Logger log = LoggerFactory.getLogger(AiChatController.class);

    private final AiChatService aiChatService;
    private final ChatRateLimiter rateLimiter;
    private final ContentService contentService;

    public AiChatController(AiChatService aiChatService, ChatRateLimiter rateLimiter,
            ContentService contentService) {
        this.aiChatService = aiChatService;
        this.rateLimiter = rateLimiter;
        this.contentService = contentService;
    }

    /** GET /api/ai/context：跳转卡片匹配清单（城市与景点双语名 + 展示图） */
    @GetMapping("/context")
    public List<AiContextCity> context() {
        return contentService.allCities().stream().map(AiContextCity::from).toList();
    }

    @PostMapping("/chat")
    public SseEmitter chat(@RequestBody ChatRequest request, HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {
        HttpSession session = httpRequest.getSession(true);
        Long userId = (Long) session.getAttribute(SESSION_USER_ID);
        boolean loggedIn = userId != null;
        String subject = loggedIn ? String.valueOf(userId) : httpRequest.getRemoteAddr();
        if (!rateLimiter.tryAcquire(loggedIn, subject)) {
            throw new RateLimitedException();
        }
        Stream<String> chunks = aiChatService.chat(request.message(), request.lang(), session).chunks();
        // 同步校验与限流失败走 JSON 错误体，因此不声明 produces；仅成功路径手动切换为 SSE
        httpResponse.setContentType(MediaType.TEXT_EVENT_STREAM_VALUE);
        SseEmitter emitter = new SseEmitter(60_000L);
        CompletableFuture.runAsync(() -> streamToEmitter(chunks, emitter, session, request.message()));
        return emitter;
    }

    @PostMapping("/chat/clear")
    public void clear(HttpServletRequest httpRequest) {
        HttpSession session = httpRequest.getSession(false);
        if (session != null) {
            aiChatService.clear(session);
        }
    }

    /** 异步推送增量块；流结束记录历史；任何失败发 error 事件降级 */
    private void streamToEmitter(Stream<String> chunks, SseEmitter emitter,
            HttpSession session, String userMessage) {
        StringBuilder answer = new StringBuilder();
        try (chunks) {
            Iterator<String> iterator = chunks.iterator();
            while (iterator.hasNext()) {
                String chunk = iterator.next();
                answer.append(chunk);
                emitter.send(SseEmitter.event().data(chunk));
            }
            aiChatService.recordExchange(session, userMessage, answer.toString());
            logTokenEstimate(userMessage, answer.toString());
            emitter.complete();
        } catch (Exception e) {
            log.warn("SSE 流式响应中断", e);
            try {
                emitter.send(SseEmitter.event().name("error").data("流式响应中断"));
            } catch (IOException ignored) {
                // 客户端已断开，无需处理
            }
            emitter.complete();
        }
    }

    /** 成本可观测:输出输入/输出 token 估算(不含消息正文,字符启发式) */
    private void logTokenEstimate(String userMessage, String answer) {
        long inputTokens = AiChatService.estimateTokens(userMessage) + SYSTEM_PROMPT_OVERHEAD_TOKENS;
        long outputTokens = AiChatService.estimateTokens(answer);
        log.info("AI 问答完成: inputTokens≈{}, outputTokens≈{}", inputTokens, outputTokens);
    }

    /** system prompt 常量开销估算(指令 + 8 城双语名索引,字符启发式粗估) */
    private static final long SYSTEM_PROMPT_OVERHEAD_TOKENS = 400;
}
