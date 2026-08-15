package com.example.myfirstproject.ai;

/** 单条对话消息：role 为 system/user/assistant 之一 */
public record LlmMessage(String role, String content) {
}
