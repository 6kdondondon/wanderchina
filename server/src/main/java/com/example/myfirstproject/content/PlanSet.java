package com.example.myfirstproject.content;

import java.util.List;

/** 一套行程（durationDays 取值 1 或 3），按天组织 */
public record PlanSet(
        int durationDays,
        List<DayItem> days) {
}
