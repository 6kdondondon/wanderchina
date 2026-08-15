package com.example.myfirstproject.content;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * 帖子 Markdown 轻量解析器(零依赖)。
 * 结构约定:frontmatter(sources 为 `- url` 列表)+ 分节标记
 * `<!-- lead:zh -->` / `<!-- body:zh -->` / `<!-- practical:en -->` 等。
 */
final class PostParser {

    private PostParser() {
    }

    static AttractionPostDetail parse(String text, String fileName) {
        List<String> sources = new ArrayList<>();
        String bodyText = text;
        int fmStart = text.indexOf("---");
        int fmEnd = text.indexOf("---", fmStart + 3);
        if (fmStart == 0 && fmEnd > 0) {
            for (String line : text.substring(3, fmEnd).split("\\R")) {
                String trimmed = line.trim();
                if (trimmed.startsWith("- ")) {
                    sources.add(trimmed.substring(2).trim());
                }
            }
            bodyText = text.substring(fmEnd + 3);
        }
        return new AttractionPostDetail(
                section(bodyText, "lead", fileName),
                paragraphs(bodyText, fileName),
                section(bodyText, "practical", fileName),
                List.copyOf(sources));
    }

    private static Localized section(String text, String name, String fileName) {
        return new Localized(
                require(extract(text, name, "zh"), fileName, name + ".zh"),
                require(extract(text, name, "en"), fileName, name + ".en"));
    }

    private static LocalizedParagraphs paragraphs(String text, String fileName) {
        return new LocalizedParagraphs(
                split(require(extract(text, "body", "zh"), fileName, "body.zh")),
                split(require(extract(text, "body", "en"), fileName, "body.en")));
    }

    /** 提取指定分节标记后的文本,直到下一个标记或文末 */
    private static String extract(String text, String name, String lang) {
        Pattern pattern = Pattern.compile(
                "<!-- " + name + ":" + lang + " -->\\s*([\\s\\S]*?)(?=<!-- |\\z)");
        Matcher matcher = pattern.matcher(text);
        return matcher.find() ? matcher.group(1).trim() : null;
    }

    /** 按空行拆分为段落,过滤空白段 */
    private static List<String> split(String value) {
        return Arrays.stream(value.split("\\R\\s*\\R"))
                .map(String::trim)
                .filter(paragraph -> !paragraph.isEmpty())
                .toList();
    }

    private static String require(String value, String fileName, String field) {
        if (value == null || value.isBlank()) {
            throw new IllegalStateException("帖子文件校验失败: " + fileName + " —— " + field + " 不能为空");
        }
        return value;
    }
}
