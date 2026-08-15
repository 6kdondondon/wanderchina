package com.example.myfirstproject.content;

import java.util.List;

/** 攻略板块（交通/实用信息）：标题 + 条目列表 */
public record Section(
        Localized title,
        List<GuideItem> items) {
}
