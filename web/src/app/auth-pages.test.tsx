import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { LanguageProvider } from "@/lib/i18n/language";
import LoginPage from "./login/page";
import RegisterPage from "./register/page";
import ProfilePage from "./me/page";

/** 认证三页测试:登录/注册/个人中心(含校验、成功跳转、错误分支) */

const pushMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, replace: vi.fn(), refresh: vi.fn() }),
}));

const refreshMock = vi.fn();
const useAuthMock = vi.fn();
vi.mock("@/components/auth/auth-provider", () => ({
  useAuth: () => useAuthMock(),
}));

function renderWithLang(ui: React.ReactElement, lang: "zh" | "en" = "zh") {
  return render(<LanguageProvider initialLang={lang}>{ui}</LanguageProvider>);
}

const fetchMock = vi.fn();
beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  pushMock.mockClear();
  refreshMock.mockReset();
  useAuthMock.mockReturnValue({ user: null, loading: false, refresh: refreshMock, logout: vi.fn() });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("LoginPage", () => {
  it("渲染登录表单", () => {
    renderWithLang(<LoginPage />);
    expect(screen.getByLabelText(/邮箱|Email/)).toBeInTheDocument();
    expect(screen.getByLabelText(/密码|Password/)).toBeInTheDocument();
  });

  it("登录成功刷新登录态并跳转首页", async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ nickname: "u", email: "a@b.c" }) });
    renderWithLang(<LoginPage />);
    fireEvent.change(screen.getByLabelText(/邮箱|Email/), { target: { value: "a@b.c" } });
    fireEvent.change(screen.getByLabelText(/密码|Password/), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: /登录|Log in/ }));
    await waitFor(() => {
      expect(refreshMock).toHaveBeenCalled();
      expect(pushMock).toHaveBeenCalledWith("/");
    });
  });

  it("凭据错误展示错误提示", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      json: async () => ({ code: "INVALID_CREDENTIALS" }),
    });
    renderWithLang(<LoginPage />);
    fireEvent.change(screen.getByLabelText(/邮箱|Email/), { target: { value: "a@b.c" } });
    fireEvent.change(screen.getByLabelText(/密码|Password/), { target: { value: "wrongpass1" } });
    fireEvent.click(screen.getByRole("button", { name: /登录|Log in/ }));
    await waitFor(() => {
      expect(screen.getByText(/错误|failed|incorrect/i)).toBeInTheDocument();
    });
    expect(pushMock).not.toHaveBeenCalled();
  });
});

describe("RegisterPage", () => {
  it("本地校验:空昵称/非法邮箱/短密码", async () => {
    const { container } = renderWithLang(<RegisterPage />);
    const form = container.querySelector("form")!;
    // fireEvent.submit 直接触发 submit 事件,绕过 jsdom 原生 constraint validation
    fireEvent.submit(form);
    expect(await screen.findByText(/昵称不能为空|Nickname is required/)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/昵称|Nickname/), { target: { value: "用户" } });
    fireEvent.submit(form);
    expect(await screen.findByText(/请输入有效邮箱|valid email/)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/邮箱|Email/), { target: { value: "a@b.c" } });
    fireEvent.submit(form);
    expect(await screen.findByText(/至少 8 位|at least 8/)).toBeInTheDocument();
  });

  it("注册成功自动登录并跳转首页", async () => {
    fetchMock
      .mockResolvedValueOnce({ ok: true, json: async () => ({ nickname: "u" }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ nickname: "u" }) });
    renderWithLang(<RegisterPage />);
    fireEvent.change(screen.getByLabelText(/昵称|nickname/i), { target: { value: "用户" } });
    fireEvent.change(screen.getByLabelText(/邮箱|email/i), { target: { value: "a@b.c" } });
    fireEvent.change(screen.getByLabelText(/密码|password/i), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: /注册|Sign up/ }));
    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/");
    });
  });

  it("邮箱已占用展示错误", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      json: async () => ({ code: "EMAIL_TAKEN" }),
    });
    const { container } = renderWithLang(<RegisterPage />);
    fireEvent.change(screen.getByLabelText(/昵称|Nickname/), { target: { value: "用户" } });
    fireEvent.change(screen.getByLabelText(/邮箱|Email/), { target: { value: "a@b.c" } });
    fireEvent.change(screen.getByLabelText(/密码|Password/), { target: { value: "password123" } });
    fireEvent.submit(container.querySelector("form")!);
    await waitFor(() => {
      expect(screen.getByText(/已被注册|already registered/)).toBeInTheDocument();
    });
  });
});

describe("ProfilePage(个人中心)", () => {
  it("未登录渲染提示", () => {
    renderWithLang(<ProfilePage />);
    expect(screen.getByText(/登录|login/i)).toBeInTheDocument();
  });

  it("已登录渲染收藏列表", async () => {
    useAuthMock.mockReturnValue({
      user: { nickname: "用户", email: "a@b.c" },
      loading: false,
      refresh: refreshMock,
      logout: vi.fn(),
    });
    fetchMock.mockResolvedValue({
      status: 200,
      ok: true,
      json: async () => ({
        cities: [
          { slug: "beijing", cityName: { zh: "北京", en: "Beijing" }, coverImage: "https://images.unsplash.com/x.jpg" },
        ],
        attractions: [
          { id: "beijing-01", name: { zh: "故宫", en: "Forbidden City" }, image: "https://images.unsplash.com/y.jpg", citySlug: "beijing", cityName: { zh: "北京", en: "Beijing" } },
        ],
      }),
    });
    renderWithLang(<ProfilePage />);
    await waitFor(() => {
      expect(screen.getByText(/用户/)).toBeInTheDocument();
      // 城市卡与景点卡均存在(景点卡含城市名链接锚点)
      expect(screen.getByText("故宫")).toBeInTheDocument();
      expect(screen.getAllByRole("link", { name: /北京/ }).length).toBeGreaterThan(0);
    });
  });

  it("收藏为空渲染空态", async () => {
    useAuthMock.mockReturnValue({
      user: { nickname: "用户", email: "a@b.c" },
      loading: false,
      refresh: refreshMock,
      logout: vi.fn(),
    });
    fetchMock.mockResolvedValue({
      status: 200,
      ok: true,
      json: async () => ({ cities: [], attractions: [] }),
    });
    renderWithLang(<ProfilePage />);
    await waitFor(() => {
      expect(screen.getByText(/还没有收藏|No favorites/)).toBeInTheDocument();
    });
  });
});
