package com.example.myfirstproject.ai;

import java.util.stream.Stream;

/** 流式问答结果：增量块流 + 输入 token 估算（成本可观测） */
public record AiChatStream(Stream<String> chunks, long inputTokenEstimate) {
}
