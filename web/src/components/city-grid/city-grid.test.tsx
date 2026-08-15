import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CityGrid } from "./city-grid";
import { FeatureNav } from "../feature-nav/feature-nav";
import { MVP_CITIES } from "@/lib/cities";

describe("CityGrid", () => {
  it("渲染全部 8 城入口", () => {
    render(<CityGrid lang="zh" />);
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(MVP_CITIES.length);
    expect(links[0]).toHaveAttribute("href", "/guides/beijing");
    expect(screen.getByText("北京")).toBeInTheDocument();
  });

  it("英文渲染英文城市名", () => {
    render(<CityGrid lang="en" />);
    expect(screen.getByText("Beijing")).toBeInTheDocument();
  });
});

describe("FeatureNav", () => {
  it("按固定顺序渲染三张入口卡", () => {
    render(<FeatureNav lang="zh" />);
    const links = screen.getAllByRole("link");
    expect(links.map((l) => l.getAttribute("href"))).toEqual([
      "/community",
      "/guides",
      "/ai",
    ]);
  });

  it("英文渲染英文标题", () => {
    render(<FeatureNav lang="en" />);
    expect(screen.getByRole("heading", { name: /Discover WanderChina/i })).toBeInTheDocument();
  });
});
