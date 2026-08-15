import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { LanguageProvider } from "@/lib/i18n/language";
import GuidesPage from "./guides/page";
import AIPage from "./ai/page";
import NewPostPage from "./community/new/page";
import GuideSlugError from "./guides/[slug]/error";

/** app/ 页面冒烟测试:mock cookies 与数据源,验证渲染与降级分支 */

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined }),
}));

const fetchCityListMock = vi.fn();
vi.mock("@/lib/data/city", () => ({
  fetchCityList: () => fetchCityListMock(),
}));

vi.mock("@/components/ai/chat-panel", () => ({
  ChatPanel: () => <div data-testid="chat-panel">chat</div>,
}));

vi.mock("@/components/community/community-ugc", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/components/community/community-ugc")>();
  return { ...original, PostForm: () => <div data-testid="post-form">form</div> };
});

const CITY_SUMMARIES = [
  {
    slug: "beijing",
    cityName: { zh: "北京", en: "Beijing" },
    coverImage: "https://images.unsplash.com/x.jpg",
    description: { zh: "古都", en: "Ancient capital" },
    viewCount: 128400,
  },
  {
    slug: "shanghai",
    cityName: { zh: "上海", en: "Shanghai" },
    coverImage: "https://images.unsplash.com/y.jpg",
    description: { zh: "魔都", en: "Modern metropolis" },
    viewCount: 96200,
  },
];

describe("GuidesPage(攻略列表页)", () => {
  beforeEach(() => {
    fetchCityListMock.mockReset();
  });

  it("数据就绪渲染城市卡片", async () => {
    fetchCityListMock.mockResolvedValue(CITY_SUMMARIES);
    render(await GuidesPage());
    // 无 lang Cookie → 默认英文
    expect(screen.getByText("Beijing")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Beijing/ })).toHaveAttribute("href", "/guides/beijing");
  });

  it("接口失败渲染双语降级提示", async () => {
    fetchCityListMock.mockRejectedValue(new Error("down"));
    render(await GuidesPage());
    expect(screen.getByText(/Failed to load guides/i)).toBeInTheDocument();
  });
});

describe("AIPage", () => {
  it("渲染标题与聊天面板", async () => {
    render(await AIPage());
    expect(screen.getByTestId("chat-panel")).toBeInTheDocument();
  });
});

describe("NewPostPage(发帖页)", () => {
  it("渲染标题与发帖表单", async () => {
    render(await NewPostPage());
    expect(screen.getByTestId("post-form")).toBeInTheDocument();
  });
});

describe("GuideSlugError(攻略页 error 边界)", () => {
  it("渲染双语降级提示", () => {
    render(
      <LanguageProvider initialLang="zh">
        <GuideSlugError />
      </LanguageProvider>,
    );
    expect(screen.getByText(/暂不可用/)).toBeInTheDocument();
  });
});
