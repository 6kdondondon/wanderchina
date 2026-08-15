package com.example.myfirstproject.content;

import java.util.List;

/** 景点(城市内容文件的子结构,按推荐序排列;post 由独立 Markdown 帖子文件加载) */
public record Attraction(
        String id,
        Localized name,
        String category,
        Localized description,
        String image,
        AttractionPost post) {
}
