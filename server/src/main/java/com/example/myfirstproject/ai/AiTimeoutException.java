package com.example.myfirstproject.ai;

/** LLM 供应商响应超时，映射 504 AI_TIMEOUT */
public class AiTimeoutException extends RuntimeException {

    public AiTimeoutException(String message) {
        super(message);
    }

    public AiTimeoutException(String message, Throwable cause) {
        super(message, cause);
    }
}
