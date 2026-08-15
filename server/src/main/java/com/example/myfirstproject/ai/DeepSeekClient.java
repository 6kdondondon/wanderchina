package com.example.myfirstproject.ai;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.util.List;
import java.util.stream.Stream;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * DeepSeek（OpenAI 兼容协议）流式客户端：POST /chat/completions（stream=true），
 * 解析 SSE 的 data 行提取增量内容，[DONE] 结束。
 * 连接阶段失败抛 {@link AiUnavailableException} / {@link AiTimeoutException}。
 */
public class DeepSeekClient implements LLMClient {

    private static final JsonMapper JSON = new JsonMapper();

    private final AiProperties props;
    private final HttpClient httpClient;

    public DeepSeekClient(AiProperties props) {
        this.props = props;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(props.timeoutSeconds()))
                .build();
    }

    @Override
    public Stream<String> chat(List<LlmMessage> messages) {
        if (props.apiKey() == null || props.apiKey().isBlank()) {
            throw new AiUnavailableException("未配置 DEEPSEEK_API_KEY，AI 问答暂不可用");
        }
        try {
            HttpResponse<Stream<String>> response =
                    httpClient.send(buildRequest(messages), HttpResponse.BodyHandlers.ofLines());
            if (response.statusCode() != 200) {
                throw new AiUnavailableException("供应商返回 HTTP " + response.statusCode());
            }
            return parse(response.body());
        } catch (HttpTimeoutException e) {
            throw new AiTimeoutException("供应商响应超时", e);
        } catch (IOException e) {
            throw new AiUnavailableException("供应商连接失败: " + e.getMessage(), e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new AiUnavailableException("供应商请求被中断", e);
        }
    }

    private HttpRequest buildRequest(List<LlmMessage> messages) {
        var root = JSON.createObjectNode();
        root.put("model", props.model());
        root.put("stream", true);
        root.put("max_tokens", props.maxTokens());
        root.put("temperature", props.temperature());
        var array = root.putArray("messages");
        for (LlmMessage message : messages) {
            var item = array.addObject();
            item.put("role", message.role());
            item.put("content", message.content());
        }
        String body = JSON.writeValueAsString(root);
        return HttpRequest.newBuilder(URI.create(props.baseUrl() + "/chat/completions"))
                .timeout(Duration.ofSeconds(props.timeoutSeconds()))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + props.apiKey())
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();
    }

    /** 逐行解析 SSE：过滤非 data 行，[DONE] 截断，提取 delta.content */
    private Stream<String> parse(Stream<String> lines) {
        return lines
                .filter(line -> line.startsWith("data:"))
                .map(line -> line.substring(5).trim())
                .takeWhile(data -> !"[DONE]".equals(data))
                .map(this::extractDelta);
    }

    private String extractDelta(String data) {
        try {
            JsonNode root = JSON.readTree(data);
            JsonNode content = root.path("choices").path(0).path("delta").path("content");
            if (content.isMissingNode() || content.isNull()) {
                return "";
            }
            return content.asString();
        } catch (Exception e) {
            throw new AiUnavailableException("供应商响应解析失败", e);
        }
    }
}
