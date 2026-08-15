package com.example.myfirstproject.ai;

/** LLM 供应商不可用（HTTP 错误 / 未配置 key），映射 503 AI_UNAVAILABLE */
public class AiUnavailableException extends RuntimeException {

    public AiUnavailableException(String message) {
        super(message);
    }

    public AiUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}
