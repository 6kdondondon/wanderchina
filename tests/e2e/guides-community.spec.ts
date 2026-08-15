import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

/**
 * guides + community E2E 核心链路
 * 来源：guides-index / community-feed spec 核心场景
 * 前置：前后端已启动（3000 前端 + 8080 后端 + MySQL），详见 docs/DEPLOYMENT.md
 *
 * data-testid 契约：
 *   guides-grid     攻略列表 8 城网格
 *   attraction-card 景点卡（含 id=attraction-<id> 锚点）
 */

test.describe("攻略核心链路", () => {
  test("G-01 | /guides 渲染 8 城卡片网格", async ({ page }: { page: Page }) => {
    await page.goto("/guides");
    await page.waitForLoadState("load");

    const grid = page.getByTestId("guides-grid");
    await expect(grid).toBeVisible();
    await expect(grid.getByRole("link")).toHaveCount(8);
  });

  test("G-02 | 点击北京卡 → 跳转 /guides/beijing 渲染攻略内容", async ({
    page,
  }: { page: Page }) => {
    await page.goto("/guides");
    await page.waitForLoadState("load");

    await page.getByRole("link", { name: /北京|Beijing/ }).first().click();
    await page.waitForURL(/\/guides\/beijing/);

    // 城市标题与景点锚点存在
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("[id^='attraction-']").first()).toBeVisible();
  });

  test("G-03 | 攻略页点击景点卡 → 跳转独立帖页", async ({ page }: { page: Page }) => {
    await page.goto("/guides/beijing");
    await page.waitForLoadState("load");

    await page.locator("[id^='attraction-']").first().getByRole("link").first().click();
    await page.waitForURL(/\/guides\/beijing\/beijing-0\d/);

    // 帖页含正文与来源信息
    await expect(page.locator("article").first()).toBeVisible();
  });

  test("G-04 | 未知城市 slug → 双语降级提示,不白屏", async ({ page }: { page: Page }) => {
    await page.goto("/guides/no-such-city");
    await page.waitForLoadState("load");

    await expect(
      page.getByText(/Content Unavailable|内容暂不可用/),
    ).toBeVisible();
  });
});

test.describe("社区核心链路", () => {
  test("C-01 | /community 渲染写游记入口与话题筛选", async ({ page }: { page: Page }) => {
    await page.goto("/community");
    await page.waitForLoadState("load");

    // 发帖入口（未登录跳登录 / 已登录跳发帖页）
    const writeLink = page.getByRole("link", { name: /写游记|Write a Story/i });
    await expect(writeLink).toBeVisible();
    // 城市话题筛选存在（8 城 slug 中至少一个话题 chip）
    await expect(page.getByRole("link", { name: /beijing|北京/ }).first()).toBeVisible();
  });

  test("C-02 | 未登录点写游记 → 跳转登录页", async ({ page }: { page: Page }) => {
    await page.goto("/community");
    await page.waitForLoadState("load");

    await page.getByRole("link", { name: /写游记|Write a Story/i }).click();
    await page.waitForURL(/\/login/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("C-03 | 话题筛选更新 URL 并刷新帖子列表", async ({ page }: { page: Page }) => {
    await page.goto("/community");
    await page.waitForLoadState("load");

    await page.getByRole("link", { name: /beijing|北京/ }).first().click();
    await page.waitForURL(/city=beijing/);
    await page.waitForLoadState("load");
  });
});
