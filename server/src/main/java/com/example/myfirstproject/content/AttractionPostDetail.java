package com.example.myfirstproject.content;

import java.util.List;

/** 景点深度帖子全文(独立帖子详情接口返回):双语导语、双语正文段落、双语实用信息与真实来源列表 */
public record AttractionPostDetail(
        Localized lead,
        LocalizedParagraphs body,
        Localized practical,
        List<String> sources) {
}
