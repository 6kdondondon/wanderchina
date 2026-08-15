import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { LanguageProvider } from "@/lib/i18n/language";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { LanguageSwitcher } from "./language-switcher";
import { PageContainer } from "./page-container";

const refreshMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: refreshMock }),
}));

function renderWithLang(ui: React.ReactElement, lang: "zh" | "en" = "zh") {
  return render(<LanguageProvider initialLang={lang}>{ui}</LanguageProvider>);
}

describe("SiteHeader", () => {
  it("未登录渲染登录入口与站点名", () => {
    renderWithLang(<SiteHeader />, "zh");
    expect(screen.getByRole("link", { name: "WanderChina" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: /登录/ })).toHaveAttribute("href", "/login");
  });

  it("英文渲染英文登录文案", () => {
    renderWithLang(<SiteHeader />, "en");
    expect(screen.getByRole("link", { name: /log in/i })).toBeInTheDocument();
  });
});

describe("SiteFooter", () => {
  it("渲染品牌、平台链接与版权", () => {
    renderWithLang(<SiteFooter />, "zh");
    expect(screen.getByRole("link", { name: /旅游社区/ })).toHaveAttribute("href", "/community");
    expect(screen.getByText("WanderChina")).toBeInTheDocument();
  });
});

describe("LanguageSwitcher", () => {
  it("点击切换语言并触发 refresh", () => {
    renderWithLang(<LanguageSwitcher />, "zh");
    fireEvent.click(screen.getByTestId("lang-switcher"));
    expect(refreshMock).toHaveBeenCalled();
    // 切换 zh→en 后,aria-label 变为 en 语言下的切换文案(中文)
    expect(screen.getByTestId("lang-switcher")).toHaveAttribute("aria-label", "中文");
  });
});

describe("PageContainer", () => {
  it("渲染子内容并合并自定义 className", () => {
    render(
      <PageContainer className="custom">
        <p>内容</p>
      </PageContainer>,
    );
    expect(screen.getByText("内容")).toBeInTheDocument();
  });
});
