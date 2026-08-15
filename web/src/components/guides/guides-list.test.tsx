import { describe, expect, it } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { GuideCityCard, GuidesList, GuidesListUnavailable } from "./guides-list";
import type { CitySummary } from "@/types/city";

const citiesFixture: CitySummary[] = [
  {
    slug: "beijing",
    cityName: { zh: "北京", en: "Beijing" },
    coverImage: "https://images.unsplash.com/photo-1?w=1600&q=85",
    description: { zh: "古都。", en: "Ancient capital." },
    viewCount: 128400,
  },
  {
    slug: "shanghai",
    cityName: { zh: "上海", en: "Shanghai" },
    coverImage: "https://images.unsplash.com/photo-2?w=1600&q=85",
    description: { zh: "魔都。", en: "Modern metropolis." },
    viewCount: 69300,
  },
  ...Array.from({ length: 6 }, (_, i) => ({
    slug: `city-${i + 3}`,
    cityName: { zh: `城市${i + 3}`, en: `City ${i + 3}` },
    coverImage: `https://images.unsplash.com/photo-${i + 3}?w=1600&q=85`,
    description: { zh: `简介${i + 3}。`, en: `Intro ${i + 3}.` },
    viewCount: 10000 + i,
  })),
];

describe("GuidesList", () => {
  it("renders 8 city cards in order", () => {
    render(<GuidesList cities={citiesFixture} lang="en" />);

    expect(screen.getByText("Beijing")).toBeTruthy();
    expect(screen.getByText("Shanghai")).toBeTruthy();
    expect(screen.getByText("City 8")).toBeTruthy();
    expect(screen.getAllByRole("link")).toHaveLength(8);
  });

  it("links each card to the city guide page", () => {
    render(<GuidesList cities={citiesFixture} lang="en" />);

    const beijingLink = screen
      .getAllByRole("link")
      .find((l) => l.getAttribute("href") === "/guides/beijing");
    expect(beijingLink).toBeDefined();
    expect(screen.getAllByRole("link").every((l) => l.getAttribute("href")?.startsWith("/guides/"))).toBe(true);
  });

  it("switches city names by language", () => {
    const { rerender } = render(<GuidesList cities={citiesFixture} lang="en" />);
    expect(screen.getByText("Beijing")).toBeTruthy();

    rerender(<GuidesList cities={citiesFixture} lang="zh" />);
    expect(screen.getByText("北京")).toBeTruthy();
    expect(screen.getByText("上海")).toBeTruthy();
  });

  it("uses a responsive grid: 2 columns on mobile, 4 on desktop", () => {
    render(<GuidesList cities={citiesFixture} lang="en" />);

    const grid = screen.getByTestId("guides-grid");
    expect(grid.className).toMatch(/grid-cols-2/);
    expect(grid.className).toMatch(/lg:grid-cols-4/);
  });
});

describe("GuideCityCard", () => {
  it("shows a fallback when the cover image fails", () => {
    render(<GuideCityCard city={citiesFixture[0]} lang="en" />);

    fireEvent.error(screen.getByRole("img", { name: /Beijing/ }));
    expect(screen.getByTestId("guide-card-fallback")).toBeTruthy();
    expect(screen.getAllByText("Beijing").length).toBeGreaterThanOrEqual(2);
  });
});

describe("GuidesListUnavailable", () => {
  it("renders a localized error message and retry button", () => {
    render(<GuidesListUnavailable lang="en" />);
    expect(screen.getByText(/Failed to load/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /Retry/ })).toBeTruthy();
  });
});
