package com.example.myfirstproject.content;

/** 必吃条目：名称 + 推荐理由，双语 */
public record MustTry(
        Localized name,
        Localized why) {
}
