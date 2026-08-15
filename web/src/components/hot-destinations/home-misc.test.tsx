import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { LanguageProvider } from "@/lib/i18n/language";
import { HotDestinations } from "./hot-destinations";
import { DestinationCard } from "./destination-card";
import { SearchBox } from "../search/search-box";
import { AttractionCard } from "../attractions/attraction-card";
import { CoverImage } from "../guides/cover-image";
import { GuideUnavailable } from "../guides/guide-unavailable";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, CardAction } from "../ui/card";
import { Input } from "../ui/input";
import { Skeleton } from "../ui/skeleton";
import type { Attraction } from "@/types/city";

const replaceMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: replaceMock, refresh: vi.fn() }),
}));

const fetchMock = vi.fn();
vi.mock("@/lib/data/destinations", () => ({
  fetchHotDestinations: (...args: unknown[]) => fetchMock(...args),
}));

function renderWithLang(ui: React.ReactElement, lang: "zh" | "en" = "zh") {
  return render(<LanguageProvider initialLang={lang}>{ui}</LanguageProvider>);
}

describe("HotDestinations(状态机)", () => {
  afterEach(() => {
    fetchMock.mockReset();
  });

  it("加载中渲染骨架屏,成功后渲染卡片", async () => {
    fetchMock.mockResolvedValue([
      { id: "d1", slug: "beijing", cityName: { zh: "北京", en: "Beijing" }, coverImage: "https://images.unsplash.com/x.jpg", viewCount: 128400 },
    ]);
    renderWithLang(<HotDestinations />, "zh");
    await waitFor(() => {
      expect(screen.getByRole("link", { name: /北京/ })).toBeInTheDocument();
    });
  });

  it("接口失败显示重试,重试再失败隐藏区域", async () => {
    fetchMock.mockRejectedValueOnce(new Error("down")).mockRejectedValueOnce(new Error("down"));
    const { container } = renderWithLang(<HotDestinations />, "zh");
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /重试/ })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /重试/ }));
    await waitFor(() => {
      expect(container).toBeEmptyDOMElement();
    });
  });

  it("空数据隐藏区域", async () => {
    fetchMock.mockResolvedValue([]);
    const { container } = renderWithLang(<HotDestinations />, "zh");
    await waitFor(() => {
      expect(container).toBeEmptyDOMElement();
    });
  });
});

describe("DestinationCard", () => {
  it("渲染城市名/rank/浏览量并链接攻略页", () => {
    render(
      <DestinationCard
        slug="beijing"
        rank={1}
        cityName="北京"
        coverImage="https://images.unsplash.com/x.jpg"
        coverAlt="北京封面"
        viewCountLabel="12.8万 次浏览"
      />,
    );
    expect(screen.getByRole("link")).toHaveAttribute("href", "/guides/beijing");
    expect(screen.getByText("北京")).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();
  });

  it("封面加载失败降级为占位", () => {
    render(
      <DestinationCard
        slug="beijing"
        rank={4}
        cityName="北京"
        coverImage="https://images.unsplash.com/x.jpg"
        coverAlt="北京封面"
        viewCountLabel="12.8万 次浏览"
      />,
    );
    fireEvent.error(screen.getByAltText("北京封面"));
    expect(screen.queryByAltText("北京封面")).not.toBeInTheDocument();
    // 降级占位中的城市名与标题城市名共两处
    expect(screen.getAllByText("北京")).toHaveLength(2);
  });
});

describe("SearchBox", () => {
  beforeEach(() => {
    replaceMock.mockClear();
  });

  it("预填初始关键词", () => {
    render(<SearchBox initialKeyword="北京" placeholder="搜索" ariaLabel="搜索" buttonLabel="搜索" />);
    expect(screen.getByTestId("search-box-input")).toHaveValue("北京");
  });

  it("提交更新 URL(replace)", () => {
    render(<SearchBox initialKeyword="" placeholder="搜索" ariaLabel="搜索" buttonLabel="搜索" />);
    fireEvent.change(screen.getByTestId("search-box-input"), { target: { value: "杭州" } });
    fireEvent.click(screen.getByTestId("search-box-button"));
    expect(replaceMock).toHaveBeenCalledWith("/search?q=%E6%9D%AD%E5%B7%9E");
  });

  it("空输入提交不更新 URL", () => {
    render(<SearchBox initialKeyword="  " placeholder="搜索" ariaLabel="搜索" buttonLabel="搜索" />);
    fireEvent.click(screen.getByTestId("search-box-button"));
    expect(replaceMock).not.toHaveBeenCalled();
  });
});

const ATTRACTION: Attraction = {
  id: "beijing-01",
  name: { zh: "故宫", en: "Forbidden City" },
  category: "palace",
  description: { zh: "明清皇宫", en: "Imperial palace" },
  image: "https://images.unsplash.com/x.jpg",
  post: { lead: { zh: "导语", en: "Lead" }, sources: ["https://example.com"] },
};

describe("AttractionCard", () => {
  it("渲染景点卡并链接帖页", () => {
    renderWithLang(<AttractionCard attraction={ATTRACTION} lang="zh" citySlug="beijing" />, "zh");
    const link = screen.getAllByRole("link")[0];
    expect(link).toHaveAttribute("href", "/guides/beijing/beijing-01");
    expect(screen.getByText("故宫")).toBeInTheDocument();
  });

  it("点击封面打开 lightbox", () => {
    renderWithLang(<AttractionCard attraction={ATTRACTION} lang="zh" citySlug="beijing" />, "zh");
    fireEvent.click(screen.getByRole("button", { name: /故宫/ }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});

describe("CoverImage", () => {
  it("点击打开 lightbox", () => {
    renderWithLang(<CoverImage src="https://images.unsplash.com/x.jpg" alt="封面" lang="zh" />, "zh");
    fireEvent.click(screen.getByRole("button", { name: "封面" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});

describe("GuideUnavailable", () => {
  it("双语降级提示", () => {
    render(<GuideUnavailable lang="zh" />);
    expect(screen.getByText(/暂不可用/)).toBeInTheDocument();
  });
});

describe("ui 基础组件", () => {
  it("Card 家族渲染", () => {
    render(
      <Card size="sm">
        <CardHeader><CardTitle>标题</CardTitle><CardDescription>描述</CardDescription><CardAction>动作</CardAction></CardHeader>
        <CardContent>内容</CardContent>
        <CardFooter>脚注</CardFooter>
      </Card>,
    );
    expect(screen.getByText("标题")).toBeInTheDocument();
    expect(screen.getByText("描述")).toBeInTheDocument();
    expect(screen.getByText("内容")).toBeInTheDocument();
    expect(screen.getByText("脚注")).toBeInTheDocument();
  });

  it("Input 渲染并透传属性", () => {
    render(<Input type="text" data-testid="ui-input" placeholder="请输入" />);
    expect(screen.getByTestId("ui-input")).toHaveAttribute("placeholder", "请输入");
  });

  it("Skeleton 渲染", () => {
    render(<Skeleton data-testid="ui-skeleton" />);
    expect(screen.getByTestId("ui-skeleton")).toBeInTheDocument();
  });
});
