package com.example.myfirstproject.ai;

/** 当日问答次数超限，映射 429 RATE_LIMITED */
public class RateLimitedException extends RuntimeException {

    public RateLimitedException() {
        super("当日问答次数已达上限，请明天再来或登录获取更高配额");
    }
}
