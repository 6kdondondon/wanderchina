package com.example.myfirstproject.community;

import java.util.List;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import com.example.myfirstproject.ai.LLMClient;
import com.example.myfirstproject.ai.LlmMessage;

/**
 * AI 审核服务:先审后发。第一道本地预检(零成本),第二道 DeepSeek JSON 审核。
 * 成本护栏:本地预检命中不调用 AI;审核输出仅 JSON 短判定。
 */
@Service
public class AiModerationService {

    private static final int MAX_TITLE_LENGTH = 120;
    private static final int MAX_CONTENT_LENGTH = 5000;

    /** URL 黑名单域名(垃圾推广常客) */
    private static final Set<String> URL_BLACKLIST = Set.of(
            "evilspam.example", "spam.example", "casino.example", "gamble.example");

    /** 敏感词表(广告/违法/仇恨类,命中即拒) */
    private static final List<String> SENSITIVE_WORDS = List.of(
            "赌博", "博彩", "赢钱", "代购", "加微信", "加V", "办证", "发票", "刷单", "兼职日结");

    private static final Pattern URL_PATTERN = Pattern.compile("https?://([\\w.-]+)");

    private static final String MODERATION_PROMPT = """
            你是内容审核员。判断用户帖子是否违反以下规则:
            1) 广告推广、引流、代购、博彩;
            2) 违法内容、仇恨辱骂;
            3) 与旅行完全无关的垃圾内容。
            仅输出一行 JSON:{"approved":true|false,"reason":"≤40字原因"}。
            存疑时放行(approved=true)。""";

    private final LLMClient llmClient;
    private final JsonMapper mapper = new JsonMapper();

    public AiModerationService(LLMClient llmClient) {
        this.llmClient = llmClient;
    }

    /** 审核标题+正文:本地预检命中直接拒绝(零 AI 成本),否则调用 AI 深度审核 */
    public ModerationResult moderate(String title, String content) {
        return moderate(title, content, List.of());
    }

    /** 审核标题+正文+标签:标签参与本地敏感词预检,并拼入 AI 审核消息 */
    public ModerationResult moderate(String title, String content, List<String> tags) {
        String precheck = localPrecheck(title, content, tags);
        if (precheck != null) {
            return ModerationResult.reject(precheck);
        }
        String tagsLine = tags.isEmpty() ? "" : "\n标签:" + String.join(",", tags);
        try {
            String output = llmClient.chat(List.of(
                    new LlmMessage("system", MODERATION_PROMPT),
                    new LlmMessage("user", "标题:" + title + "\n正文:" + content + tagsLine)))
                    .collect(Collectors.joining());
            return parseDecision(output);
        } catch (RuntimeException e) {
            // 供应商不可用(AiUnavailableException/AiTimeoutException)向上传播转 503
            throw e;
        }
    }

    /** 本地预检:返回拒绝 code;通过返回 null */
    private String localPrecheck(String title, String content, List<String> tags) {
        if (title == null || title.isBlank()) {
            return "TITLE_EMPTY";
        }
        if (title.length() > MAX_TITLE_LENGTH) {
            return "TITLE_TOO_LONG";
        }
        if (content == null || content.isBlank()) {
            return "CONTENT_EMPTY";
        }
        if (content.length() > MAX_CONTENT_LENGTH) {
            return "CONTENT_TOO_LONG";
        }
        Matcher urlMatcher = URL_PATTERN.matcher(content.toLowerCase());
        while (urlMatcher.find()) {
            if (URL_BLACKLIST.contains(urlMatcher.group(1))) {
                return "SUSPICIOUS_URL";
            }
        }
        for (String word : SENSITIVE_WORDS) {
            if (content.contains(word) || title.contains(word)) {
                return "SENSITIVE_WORD";
            }
            for (String tag : tags) {
                if (tag.contains(word)) {
                    return "SENSITIVE_WORD";
                }
            }
        }
        return null;
    }

    /** 解析 AI 输出 JSON;解析失败视为拒绝(安全优先) */
    private ModerationResult parseDecision(String output) {
        try {
            JsonNode node = mapper.readTree(output);
            boolean approved = node.path("approved").asBoolean(false);
            String reason = node.path("reason").asText("");
            return approved ? ModerationResult.approve() : ModerationResult.reject(reason.isBlank() ? "MODERATION_REJECTED" : reason);
        } catch (Exception e) {
            return ModerationResult.reject("MODERATION_REJECTED");
        }
    }
}
