package com.example.myfirstproject.ai;

/** 问答请求体：用户消息 + 回答语言（en/zh） */
public record ChatRequest(String message, String lang) {
}
