package com.example.myfirstproject.ai;

import java.util.List;
import java.util.stream.Stream;

/**
 * LLM 供应商客户端抽象：接收完整消息序列（system + history + user），
 * 返回回答内容的增量文本块流（lazy，消费时才触发真实网络调用）。
 * 连接阶段失败抛 {@link AiUnavailableException} 或 {@link AiTimeoutException}。
 */
public interface LLMClient {

    /** 流式问答：按顺序返回回答的增量文本块 */
    Stream<String> chat(List<LlmMessage> messages);
}
