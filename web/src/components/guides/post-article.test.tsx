import { describe, expect, it } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { PostArticle } from "./post-article";
import type { AttractionPostDetail } from "@/types/city";

const postFixture: AttractionPostDetail = {
  lead: {
    zh: "清晨七点，筒子河的水面刚泛起第一层金光。",
    en: "At seven in the morning, the moat's water catches its first sheet of gold.",
  },
  body: {
    zh: ["第一段。", "第二段。", "第三段。"],
    en: ["Paragraph one.", "Paragraph two.", "Paragraph three."],
  },
  practical: {
    zh: "开放时间：8:30–17:00，周一闭馆。",
    en: "Hours: 8:30–17:00, closed Mondays.",
  },
  sources: ["https://www.dpm.org.cn/", "https://example.com/guide"],
};

const baseProps = {
  name: { zh: "故宫", en: "Forbidden City" },
  image: "https://images.unsplash.com/photo-1?w=1600&q=85",
  category: "heritage",
  post: postFixture,
  citySlug: "beijing",
  cityName: { zh: "北京", en: "Beijing" },
  lang: "en" as const,
};

describe("PostArticle", () => {
  it("renders title, lead and body paragraphs in the current language", () => {
    render(<PostArticle {...baseProps} />);

    expect(screen.getByRole("heading", { level: 1, name: /Forbidden City/ })).toBeTruthy();
    expect(screen.getByText(/first sheet of gold/)).toBeTruthy();
    expect(screen.getByText("Paragraph one.")).toBeTruthy();
    expect(screen.getByText("Paragraph three.")).toBeTruthy();
  });

  it("switches copy by language", () => {
    const { rerender } = render(<PostArticle {...baseProps} lang="en" />);
    expect(screen.getByText("Paragraph one.")).toBeTruthy();

    rerender(<PostArticle {...baseProps} lang="zh" />);
    expect(screen.getByText("第一段。")).toBeTruthy();
    expect(screen.getByText(/筒子河/)).toBeTruthy();
  });

  it("renders practical information", () => {
    render(<PostArticle {...baseProps} />);
    expect(screen.getByText(/closed Mondays/)).toBeTruthy();
  });

  it("renders source links", () => {
    render(<PostArticle {...baseProps} />);
    const link = screen.getByRole("link", { name: /dpm\.org\.cn/ });
    expect(link).toBeTruthy();
    expect(link.getAttribute("href")).toBe("https://www.dpm.org.cn/");
  });

  it("renders a back link to the city guide page", () => {
    render(<PostArticle {...baseProps} />);
    const backLink = screen
      .getAllByRole("link")
      .find((l) => l.getAttribute("href") === "/guides/beijing");
    expect(backLink).toBeDefined();
  });

  it("shows a localized fallback when the cover image fails", () => {
    render(<PostArticle {...baseProps} />);
    fireEvent.error(screen.getByRole("img", { name: /Forbidden City/ }));
    expect(screen.getByTestId("post-image-fallback")).toBeTruthy();
  });
});
