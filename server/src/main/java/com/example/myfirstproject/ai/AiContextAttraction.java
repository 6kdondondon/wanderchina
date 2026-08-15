package com.example.myfirstproject.ai;

import com.example.myfirstproject.content.Localized;

/** AI 跳转卡片匹配清单中的景点项 */
public record AiContextAttraction(String id, Localized name, String image) {
}
