package com.example.myfirstproject.content;

import java.util.List;

/** 搜索结果:三组(城市/景点/攻略条目) */
public record SearchResult(
        List<HotDestination> cities,
        List<AttractionHit> attractions,
        List<GuideEntryHit> guideEntries) {

    public static SearchResult empty() {
        return new SearchResult(List.of(), List.of(), List.of());
    }
}
