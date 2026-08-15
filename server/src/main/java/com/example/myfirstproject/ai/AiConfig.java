package com.example.myfirstproject.ai;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** AI 模块装配：DeepSeek 配置与客户端（key 走环境变量，禁止硬编码） */
@Configuration
public class AiConfig {

    @Bean
    public AiProperties aiProperties(
            @Value("${ai.deepseek.base-url:https://api.deepseek.com}") String baseUrl,
            @Value("${ai.deepseek.api-key:}") String apiKey,
            @Value("${ai.deepseek.model:deepseek-chat}") String model,
            @Value("${ai.deepseek.timeout-seconds:60}") long timeoutSeconds,
            @Value("${ai.deepseek.max-tokens:1024}") int maxTokens,
            @Value("${ai.deepseek.temperature:0.7}") double temperature) {
        return new AiProperties(baseUrl, apiKey, model, timeoutSeconds, maxTokens, temperature);
    }

    @Bean
    public DeepSeekClient deepSeekClient(AiProperties props) {
        return new DeepSeekClient(props);
    }

    @Bean
    public ChatRateLimiter chatRateLimiter(
            @Value("${ai.rate-limit.guest-daily:20}") int guestDaily,
            @Value("${ai.rate-limit.user-daily:100}") int userDaily) {
        return new ChatRateLimiter(guestDaily, userDaily);
    }
}
