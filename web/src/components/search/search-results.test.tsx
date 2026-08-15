import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { SearchResults } from "./search-results";
import type { SearchResponse } from "@/types/search";

const fixture: SearchResponse = {
  cities: [
    {
      id: "dest-002",
      slug: "xian",
      cityName: { zh: "西安", en: "Xi'an" },
      coverImage: "https://images.unsplash.com/photo-1?w=2400&q=85",
      viewCount: 96200,
    },
  ],
  attractions: [
    {
      id: "xian-01",
      name: { zh: "兵马俑", en: "Terracotta Army" },
      category: "heritage",
      image: "https://images.unsplash.com/photo-2?w=1600&q=85",
      citySlug: "xian",
      cityName: { zh: "西安", en: "Xi'an" },
    },
  ],
  guideEntries: [
    {
      citySlug: "beijing",
      cityName: { zh: "北京", en: "Beijing" },
      section: "transport",
      label: { zh: "机场", en: "Airports" },
      detail: { zh: "机场快线。", en: "Airport express." },
    },
  ],
};

const emptyFixture: SearchResponse = { cities: [], attractions: [], guideEntries: [] };

describe("SearchResults", () => {
  it("renders three result groups: cities, attractions, guide entries", () => {
    render(<SearchResults result={fixture} keyword="xian" lang="en" />);

    expect(screen.getByText("Cities")).toBeInTheDocument();
    expect(screen.getByText("Attractions")).toBeInTheDocument();
    expect(screen.getByText("Guides")).toBeInTheDocument();
    expect(screen.getAllByText(/Xi'an/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Terracotta Army")).toBeInTheDocument();
    expect(screen.getByText("Airports")).toBeInTheDocument();
  });

  it("links city hits to the guide page and attraction hits to the anchor", () => {
    render(<SearchResults result={fixture} keyword="xian" lang="en" />);

    const cityLink = screen.getAllByRole("link").find((l) => l.getAttribute("href") === "/guides/xian");
    expect(cityLink).toBeDefined();

    const attractionLink = screen
      .getAllByRole("link")
      .find((l) => l.getAttribute("href") === "/guides/xian#attraction-xian-01");
    expect(attractionLink).toBeDefined();
  });

  it("links guide entry hits to the section anchor", () => {
    render(<SearchResults result={fixture} keyword="airport" lang="en" />);

    const guideLink = screen
      .getAllByRole("link")
      .find((l) => l.getAttribute("href") === "/guides/beijing#guide-transport");
    expect(guideLink).toBeDefined();
  });

  it("shows the localized empty state when nothing matched", () => {
    render(<SearchResults result={emptyFixture} keyword="xyz" lang="en" />);
    expect(screen.getByText(/No results for "xyz"/)).toBeInTheDocument();
  });
});
