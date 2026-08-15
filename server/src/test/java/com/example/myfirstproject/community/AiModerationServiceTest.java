package com.example.myfirstproject.community;

import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Stream;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.example.myfirstproject.ai.AiUnavailableException;
import com.example.myfirstproject.ai.LLMClient;
import com.example.myfirstproject.ai.LlmMessage;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * AI 审核服务测试(注入 Fake LLMClient,零网络)。
 * 契约来源:community-ugc spec(先审后发、本地预检拦截、审核失败拒绝)。
 */
class AiModerationServiceTest {

    /** 可编程 Fake:返回预置输出或抛异常,记录调用次数 */
    static class FakeModerationClient implements LLMClient {
        String nextOutput = "{\"approved\":true,\"reason\":\"\"}";
        RuntimeException nextError = null;
        final AtomicInteger calls = new AtomicInteger();

        @Override
        public Stream<String> chat(List<LlmMessage> messages) {
            calls.incrementAndGet();
            if (nextError != null) {
                throw nextError;
            }
            return Stream.of(nextOutput);
        }
    }

    private final FakeModerationClient fake = new FakeModerationClient();
    private AiModerationService service;

    @BeforeEach
    void setUp() {
        service = new AiModerationService(fake);
    }

    @Test
    void approvesCleanContent() {
        ModerationResult result = service.moderate("北京三日游分享", "第一天去了故宫,人很多但值得。");

        assertThat(result.approved()).isTrue();
        assertThat(fake.calls.get()).isEqualTo(1);
    }

    @Test
    void rejectsWhenAiSaysSoWithReason() {
        fake.nextOutput = "{\"approved\":false,\"reason\":\"广告内容\"}";

        ModerationResult result = service.moderate("超值优惠不容错过", "全场特价促销,快来抢购");

        assertThat(result.approved()).isFalse();
        assertThat(result.reason()).contains("广告");
    }

    @Test
    void propagatesSupplierFailure() {
        fake.nextError = new AiUnavailableException("down");

        assertThatThrownBy(() -> service.moderate("标题", "正文"))
                .isInstanceOf(AiUnavailableException.class);
    }

    @Test
    void treatsUnparseableOutputAsReject() {
        fake.nextOutput = "这不是 JSON";

        ModerationResult result = service.moderate("标题", "正文");

        assertThat(result.approved()).isFalse();
    }

    @Test
    void localPrecheckRejectsWithoutCallingAi() {
        assertThat(service.moderate("  ", "正文").approved()).isFalse();
        assertThat(service.moderate("标题", "  ").approved()).isFalse();
        assertThat(service.moderate("标题", "x".repeat(5001)).approved()).isFalse();
        assertThat(service.moderate("标题", "访问 http://evilspam.example 有惊喜").approved()).isFalse();
        assertThat(service.moderate("标题", "这里可以赌博赢钱").approved()).isFalse();
        // 本地预检命中不产生 AI 调用(成本护栏)
        assertThat(fake.calls.get()).isZero();
    }
}
