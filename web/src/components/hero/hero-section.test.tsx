import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { HeroSection } from "./hero-section";
import { HeroBackground } from "./hero-background";
import { HeroSearch } from "./hero-search";

const pushMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, replace: vi.fn(), refresh: vi.fn() }),
}));

describe("HeroSection(服务端组件)", () => {
  it("渲染双语标语、副标题与搜索框", () => {
    render(<HeroSection lang="zh" />);
    expect(screen.getByTestId("hero-slogan")).toHaveTextContent(/漫游中国/);
    expect(screen.getByTestId("hero-subtitle")).toBeInTheDocument();
    expect(screen.getByTestId("hero-search-input")).toBeInTheDocument();
  });

  it("英文语言渲染英文标语", () => {
    render(<HeroSection lang="en" />);
    expect(screen.getByTestId("hero-slogan")).toHaveTextContent(/Wander China, Wonder China/);
  });
});

describe("HeroBackground", () => {
  it("默认渲染背景图", () => {
    render(<HeroBackground alt="背景" />);
    expect(screen.getByTestId("hero-bg-image")).toHaveAttribute("alt", "背景");
  });

  it("图片加载失败切换为降级渐变", () => {
    render(<HeroBackground alt="背景" />);
    fireEvent.error(screen.getByTestId("hero-bg-image"));
    expect(screen.getByTestId("hero-bg-fallback")).toBeInTheDocument();
    expect(screen.queryByTestId("hero-bg-image")).not.toBeInTheDocument();
  });
});

describe("HeroSearch", () => {
  it("空输入提交不跳转", () => {
    render(<HeroSearch placeholder="搜索" ariaLabel="搜索" buttonLabel="搜索" />);
    fireEvent.submit(screen.getByTestId("hero-search-input"));
    expect(pushMock).not.toHaveBeenCalled();
  });

  it("有效关键词编码后跳转 /search", () => {
    render(<HeroSearch placeholder="搜索" ariaLabel="搜索" buttonLabel="搜索" />);
    fireEvent.change(screen.getByTestId("hero-search-input"), { target: { value: "北京" } });
    fireEvent.click(screen.getByTestId("hero-search-button"));
    expect(pushMock).toHaveBeenCalledWith("/search?q=%E5%8C%97%E4%BA%AC");
  });
});
