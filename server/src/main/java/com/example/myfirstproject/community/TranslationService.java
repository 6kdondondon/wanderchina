package com.example.myfirstproject.community;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.example.myfirstproject.ai.LLMClient;
import com.example.myfirstproject.ai.LlmMessage;

/**
 * 社区内容翻译:字符启发式语言检测(CJK 占比,零成本),DeepSeek 非流式翻译。
 * 供应商不可用返回 null(调用方降级为无译文,不阻断发布)。
 */
@Service
public class TranslationService {

    private static final String PROMPT_TEMPLATE = """
            你是一名翻译。将以下文本翻译为%s。要求:
            1) 保留原文意思与语气;
            2) 保留 Markdown 语法结构(标题、列表、图片语法等);
            3) 只输出译文,不要任何解释。
            文本:
            """;

    private final LLMClient llmClient;

    public TranslationService(LLMClient llmClient) {
        this.llmClient = llmClient;
    }

    /** 判断文本是否以中文为主:含任意 CJK 字符即视为中文(社区语境:英文帖夹中文地名仍按中文处理) */
    public boolean isChinese(String text) {
        if (text == null || text.isBlank()) {
            return false;
        }
        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            Character.UnicodeScript script = Character.UnicodeScript.of(c);
            if (script == Character.UnicodeScript.HAN
                    || script == Character.UnicodeScript.HIRAGANA
                    || script == Character.UnicodeScript.KATAKANA) {
                return true;
            }
        }
        return false;
    }

    /** 检测原文语言并翻译为另一种语言;失败返回 null */
    public String translateToOtherLanguage(String text) {
        String target = isChinese(text) ? "英语" : "中文";
        try {
            return llmClient.chat(List.of(
                    new LlmMessage("system", PROMPT_TEMPLATE.formatted(target)),
                    new LlmMessage("user", text)))
                    .collect(Collectors.joining())
                    .trim();
        } catch (RuntimeException e) {
            // 供应商不可用/超时:降级为无译文
            return null;
        }
    }
}
