package com.example.myfirstproject.content;

import java.util.List;

/** 行程单日条目：主题、景点引用（须命中该城景点 zh/en 名）、提示 */
public record DayItem(
        int day,
        Localized title,
        List<String> highlights,
        Localized note) {
}
