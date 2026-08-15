import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import SearchPage from "./search/page";
import CommunityPostPage from "./community/[id]/page";
import GuideSlugPage from "./guides/[slug]/page";
import AttractionPostPage from "./guides/[slug]/[attractionId]/page";

/** app/ 页面冒烟测试(第二批):搜索页、帖子详情页、城市攻略页、景点帖页 */

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined }),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}));

const fetchCityDetailMock = vi.fn();
const fetchAttractionPostMock = vi.fn();
vi.mock("@/lib/data/city", () => ({
  API_BASE_URL: "http://localhost:8080",
  fetchCityDetail: (...args: unknown[]) => fetchCityDetailMock(...args),
  fetchCityList: vi.fn(),
  fetchAttractionPost: (...args: unknown[]) => fetchAttractionPostMock(...args),
}));

const fetchSearchMock = vi.fn();
vi.mock("@/lib/data/search", () => ({
  fetchSearch: (...args: unknown[]) => fetchSearchMock(...args),
}));

vi.mock("@/components/search/search-results", () => ({
  SearchResults: () => <div data-testid="search-results">results</div>,
}));

vi.mock("@/components/community/community-ugc", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/components/community/community-ugc")>();
  return { ...original, PostDetailView: () => <div data-testid="post-detail">detail</div> };
});

vi.mock("@/components/guides/post-article", () => ({
  PostArticle: () => <div data-testid="post-article">article</div>,
}));

const CITY_DETAIL = {
  slug: "beijing",
  cityName: { zh: "北京", en: "Beijing" },
  coverImage: "https://images.unsplash.com/x.jpg",
  description: { zh: "古都", en: "Ancient capital" },
  viewCount: 128400,
  attractions: [
    {
      id: "beijing-01",
      name: { zh: "故宫", en: "Forbidden City" },
      category: "palace",
      description: { zh: "明清皇宫", en: "Imperial palace" },
      image: "https://images.unsplash.com/y.jpg",
      post: { lead: { zh: "导语", en: "Lead" }, sources: ["https://example.com"] },
    },
  ],
  guide: {
    itinerary: [
      { durationDays: 1, days: [{ title: { zh: "一天", en: "Day 1" }, note: { zh: "注", en: "Note" }, highlights: ["故宫"] }] },
    ],
    transport: { title: { zh: "交通", en: "Transport" }, items: [] },
    food: { title: { zh: "美食", en: "Food" }, intro: { zh: "吃", en: "Eat" }, mustTry: [] },
    practical: { title: { zh: "实用", en: "Practical" }, items: [] },
  },
};

const POST_DETAIL = {
  lead: { zh: "导语", en: "Lead" },
  body: { zh: ["一", "二", "三"], en: ["a", "b", "c"] },
  practical: { zh: "开放时间", en: "Hours" },
  sources: ["https://example.com"],
};

describe("SearchPage(搜索结果页)", () => {
  beforeEach(() => {
    fetchSearchMock.mockReset();
  });

  it("无关键词渲染空态引导", async () => {
    render(await SearchPage({ searchParams: Promise.resolve({}) }));
    expect(screen.getByTestId("search-box-input")).toHaveValue("");
  });

  it("有关键词渲染搜索结果", async () => {
    fetchSearchMock.mockResolvedValue({ cities: [], attractions: [], guideEntries: [] });
    render(await SearchPage({ searchParams: Promise.resolve({ q: "beijing" }) }));
    expect(screen.getByTestId("search-results")).toBeInTheDocument();
  });

  it("搜索接口失败渲染降级提示", async () => {
    fetchSearchMock.mockRejectedValue(new Error("down"));
    render(await SearchPage({ searchParams: Promise.resolve({ q: "beijing" }) }));
    expect(screen.queryByTestId("search-results")).not.toBeInTheDocument();
  });
});

describe("CommunityPostPage(帖子详情页)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("帖子存在渲染详情视图", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ title: "帖子", content: "正文" }),
      }),
    );
    render(await CommunityPostPage({ params: Promise.resolve({ id: "1" }) }));
    expect(screen.getByTestId("post-detail")).toBeInTheDocument();
  });

  it("帖子不存在渲染降级提示", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) }),
    );
    render(await CommunityPostPage({ params: Promise.resolve({ id: "999" }) }));
    expect(screen.getByText(/Content Unavailable|暂不可用/i)).toBeInTheDocument();
  });
});

describe("GuideSlugPage(城市攻略页)", () => {
  beforeEach(() => {
    fetchCityDetailMock.mockReset();
  });

  it("城市数据就绪渲染攻略内容", async () => {
    fetchCityDetailMock.mockResolvedValue(CITY_DETAIL);
    render(await GuideSlugPage({ params: Promise.resolve({ slug: "beijing" }) }));
    expect(screen.getByText("Forbidden City")).toBeInTheDocument();
  });

  it("后端不可用渲染降级提示", async () => {
    fetchCityDetailMock.mockRejectedValue(new Error("down"));
    render(await GuideSlugPage({ params: Promise.resolve({ slug: "beijing" }) }));
    expect(screen.getByText(/Content Unavailable|暂不可用/i)).toBeInTheDocument();
  });
});

describe("AttractionPostPage(景点帖页)", () => {
  beforeEach(() => {
    fetchCityDetailMock.mockReset();
    fetchAttractionPostMock.mockReset();
  });

  it("渲染帖子全文", async () => {
    fetchCityDetailMock.mockResolvedValue(CITY_DETAIL);
    fetchAttractionPostMock.mockResolvedValue(POST_DETAIL);
    render(
      await AttractionPostPage({ params: Promise.resolve({ slug: "beijing", attractionId: "beijing-01" }) }),
    );
    expect(screen.getByTestId("post-article")).toBeInTheDocument();
  });

  it("景点不存在渲染降级提示", async () => {
    fetchCityDetailMock.mockResolvedValue(CITY_DETAIL);
    fetchAttractionPostMock.mockResolvedValue(POST_DETAIL);
    render(
      await AttractionPostPage({ params: Promise.resolve({ slug: "beijing", attractionId: "no-such" }) }),
    );
    expect(screen.getByText(/Content Unavailable|暂不可用/i)).toBeInTheDocument();
  });

  it("接口失败渲染降级提示", async () => {
    fetchCityDetailMock.mockRejectedValue(new Error("down"));
    render(
      await AttractionPostPage({ params: Promise.resolve({ slug: "beijing", attractionId: "beijing-01" }) }),
    );
    expect(screen.getByText(/Content Unavailable|暂不可用/i)).toBeInTheDocument();
  });
});
