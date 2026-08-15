package com.example.myfirstproject.ai;

/** DeepSeek 接入配置（key 必须通过环境变量 DEEPSEEK_API_KEY 注入） */
public record AiProperties(
        String baseUrl,
        String apiKey,
        String model,
        long timeoutSeconds,
        int maxTokens,
        double temperature) {
}
