package com.example.myfirstproject.content;

import java.util.List;

/** 双语段落数组(帖子正文) */
public record LocalizedParagraphs(List<String> zh, List<String> en) {
}
