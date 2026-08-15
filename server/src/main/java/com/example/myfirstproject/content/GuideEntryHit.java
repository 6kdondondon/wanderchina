package com.example.myfirstproject.content;

/** 攻略条目搜索结果:所属城市 + 板块标识(供板块锚点跳转)+ 双语标签与摘要 */
public record GuideEntryHit(
        String citySlug,
        Localized cityName,
        String section,
        Localized label,
        Localized detail) {
}
