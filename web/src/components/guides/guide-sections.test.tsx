import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { GuideSections } from "./guide-sections";
import type { Guide } from "@/types/city";

/** 测试夹具：最小合法 guide（与后端 schema 对应） */
const guideFixture: Guide = {
  itinerary: [
    {
      durationDays: 1,
      days: [
        {
          day: 1,
          title: { zh: "一日", en: "Day One" },
          highlights: ["Forbidden City"],
          note: { zh: "一。", en: "One." },
        },
      ],
    },
    {
      durationDays: 3,
      days: [
        {
          day: 1,
          title: { zh: "三天一", en: "First of Three" },
          highlights: ["Forbidden City", "Hutongs"],
          note: { zh: "三一。", en: "Three one." },
        },
        {
          day: 2,
          title: { zh: "三天二", en: "Second of Three" },
          highlights: ["Great Wall"],
          note: { zh: "三二。", en: "Three two." },
        },
        {
          day: 3,
          title: { zh: "三天三", en: "Third of Three" },
          highlights: ["Temple of Heaven"],
          note: { zh: "三三。", en: "Three three." },
        },
      ],
    },
  ],
  transport: {
    title: { zh: "交通指南", en: "Getting Around" },
    items: [
      {
        label: { zh: "机场", en: "Airports" },
        detail: { zh: "机场快线。", en: "Airport express." },
      },
    ],
  },
  food: {
    title: { zh: "美食清单", en: "What to Eat" },
    intro: { zh: "吃。", en: "Eat." },
    mustTry: [
      {
        name: { zh: "烤鸭", en: "Peking Duck" },
        why: { zh: "好吃。", en: "Tasty." },
      },
    ],
  },
  practical: {
    title: { zh: "实用信息", en: "Good to Know" },
    items: [
      {
        label: { zh: "季节", en: "Best time" },
        detail: { zh: "春秋。", en: "Spring and autumn." },
      },
    ],
  },
};

describe("GuideSections", () => {
  it("renders four sections in fixed order: itinerary → transport → food → practical", () => {
    render(<GuideSections guide={guideFixture} lang="en" />);

    const headings = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual(["Suggested Itineraries", "Getting Around", "What to Eat", "Good to Know"]);
  });

  it("renders 1-day and 3-day itinerary plans with day entries and highlights", () => {
    render(<GuideSections guide={guideFixture} lang="en" />);

    expect(screen.getByText(/Day One/)).toBeInTheDocument();
    expect(screen.getByText(/First of Three/)).toBeInTheDocument();
    expect(screen.getByText(/Second of Three/)).toBeInTheDocument();
    expect(screen.getByText(/Third of Three/)).toBeInTheDocument();
    // highlights 景点引用（1 日行程的故宫）
    expect(screen.getAllByText("Forbidden City").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Great Wall")).toBeInTheDocument();
  });

  it("switches copy by language", () => {
    const { rerender } = render(<GuideSections guide={guideFixture} lang="en" />);
    expect(screen.getByText("Suggested Itineraries")).toBeInTheDocument();
    expect(screen.getByText("Eat.")).toBeInTheDocument();

    rerender(<GuideSections guide={guideFixture} lang="zh" />);
    expect(screen.getByText("行程建议")).toBeInTheDocument();
    expect(screen.getByText("交通指南")).toBeInTheDocument();
    expect(screen.getByText("美食清单")).toBeInTheDocument();
    expect(screen.getByText("实用信息")).toBeInTheDocument();
    expect(screen.getByText("好吃。")).toBeInTheDocument();
  });
});
