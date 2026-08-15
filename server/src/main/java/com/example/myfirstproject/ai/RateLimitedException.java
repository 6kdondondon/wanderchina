package com.example.myfirstproject.ai;

/** 操作次数超限,映射 429 RATE_LIMITED */
public class RateLimitedException extends RuntimeException {

    public RateLimitedException() {
        super("操作过于频繁,请稍后再试");
    }

    public RateLimitedException(String message) {
        super(message);
    }
}
