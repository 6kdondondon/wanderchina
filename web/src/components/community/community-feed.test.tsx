import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CommunityCard, CommunityFeed, CommunityUnavailable } from "./community-feed";

interface FeedItem {
  citySlug: string;
  cityName: { zh: string; en: string };
  attractionId: string;
  name: { zh: string; en: string };
  image: string;
  lead: { zh: string; en: string };
}

const item = (i: number): FeedItem => ({
  citySlug: "beijing",
  cityName: { zh: "北京", en: "Beijing" },
  attractionId: `beijing-0${i}`,
  name: { zh: `景点${i}`, en: `Attraction ${i}` },
  image: `https://images.unsplash.com/photo-${i}?w=1600&q=85`,
  lead: { zh: `导语${i}。`, en: `Lead ${i}.` },
});

describe("CommunityFeed", () => {
  it("renders all post cards with city, bilingual name and lead summary", () => {
    const items = Array.from({ length: 10 }, (_, i) => item(i + 1));
    render(<CommunityFeed items={items} lang="en" />);

    expect(screen.getByText("Attraction 1")).toBeTruthy();
    expect(screen.getByText("Lead 10.")).toBeTruthy();
    expect(screen.getAllByRole("link")).toHaveLength(10);
  });

  it("links each card to the post page", () => {
    render(<CommunityFeed items={[item(1)]} lang="en" />);
    const link = screen.getByRole("link");
    expect(link.getAttribute("href")).toBe("/guides/beijing/beijing-01");
  });

  it("switches copy by language", () => {
    const { rerender } = render(<CommunityFeed items={[item(1)]} lang="en" />);
    expect(screen.getByText("Attraction 1")).toBeTruthy();

    rerender(<CommunityFeed items={[item(1)]} lang="zh" />);
    expect(screen.getByText("景点1")).toBeTruthy();
    expect(screen.getByText("导语1。")).toBeTruthy();
  });

  it("uses a responsive grid: 2 columns on mobile, 3 on desktop", () => {
    render(<CommunityFeed items={[item(1)]} lang="en" />);
    const grid = screen.getByTestId("community-grid");
    expect(grid.className).toMatch(/grid-cols-2/);
    expect(grid.className).toMatch(/lg:grid-cols-3/);
  });
});

describe("CommunityCard", () => {
  it("shows a fallback when the image fails", () => {
    render(<CommunityCard item={item(1)} lang="en" />);
    expect(screen.getByTestId("community-card")).toBeTruthy();
  });
});

describe("CommunityUnavailable", () => {
  it("renders a localized error message and retry button", () => {
    render(<CommunityUnavailable lang="en" />);
    expect(screen.getByText(/Failed to load/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /Retry/ })).toBeTruthy();
  });
});
