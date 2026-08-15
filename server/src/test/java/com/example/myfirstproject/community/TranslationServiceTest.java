package com.example.myfirstproject.community;

import java.util.List;
import java.util.stream.Stream;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.example.myfirstproject.ai.AiUnavailableException;
import com.example.myfirstproject.ai.LLMClient;
import com.example.myfirstproject.ai.LlmMessage;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * 翻译服务测试(注入 Fake LLMClient,零网络)。
 * 契约来源:community-translation spec(语言检测、翻译调用、失败降级)。
 */
class TranslationServiceTest {

    /** 可编程 Fake:返回预置译文或抛异常 */
    static class FakeTranslationClient implements LLMClient {
        String nextOutput = "TRANSLATED";
        RuntimeException nextError = null;

        @Override
        public Stream<String> chat(List<LlmMessage> messages) {
            if (nextError != null) {
                throw nextError;
            }
            return Stream.of(nextOutput);
        }
    }

    private final FakeTranslationClient fake = new FakeTranslationClient();
    private TranslationService service;

    @BeforeEach
    void setUp() {
        service = new TranslationService(fake);
    }

    @Test
    void detectsChineseAndTranslatesToEnglish() {
        String result = service.translateToOtherLanguage("北京三日游攻略");
        assertThat(result).isEqualTo("TRANSLATED");
    }

    @Test
    void detectsEnglishAndTranslatesToChinese() {
        String result = service.translateToOtherLanguage("A great trip in Beijing");
        assertThat(result).isEqualTo("TRANSLATED");
    }

    @Test
    void detectsChineseEvenWhenMixed() {
        assertThat(service.isChinese("故宫 the Forbidden City")).isTrue();
        assertThat(service.isChinese("Hello 世界")).isTrue();
    }

    @Test
    void supplierFailureDegradesToNull() {
        fake.nextError = new AiUnavailableException("down");

        assertThat(service.translateToOtherLanguage("任何内容")).isNull();
    }
}
