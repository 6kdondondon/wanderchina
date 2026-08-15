package com.example.myfirstproject.content;

import java.util.List;

/** 美食板块：标题 + 引言 + 必吃清单 */
public record FoodSection(
        Localized title,
        Localized intro,
        List<MustTry> mustTry) {
}
