package com.example.myfirstproject.content;

/** 板块条目：标签 + 详情，双语 */
public record GuideItem(
        Localized label,
        Localized detail) {
}
