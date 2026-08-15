package com.example.myfirstproject.content;

import java.util.List;

/** 城市攻略：四板块（行程/交通/美食/实用信息），全部双语 */
public record Guide(
        List<PlanSet> itinerary,
        Section transport,
        FoodSection food,
        Section practical) {
}
