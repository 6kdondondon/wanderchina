package com.example.myfirstproject.content;

import java.util.List;

/** 景点帖子摘要(随城市详情接口返回):双语导语与真实来源列表;全文见 AttractionPostDetail */
public record AttractionPost(
        Localized lead,
        List<String> sources) {
}
