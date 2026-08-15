import { test, expect } from "@playwright/test";
import type { Page, Route } from "@playwright/test";

/**
 * homepage-hero E2E 测试
 * 来源：specs/homepage-hero.md 核心场景 SC-01 ~ SC-08
 *
 * 每个 SC 的 WHEN/THEN/AND 对应独立 test() 块，块首注释标注编号。
 * 异步等待策略：Playwright 自动等待（locator 断言前自动等待可见/可交互），
 * 导航统一由 beforeEach 处理（goto + waitForLoadState），特殊场景在块内 reload。
 *
 * data-testid 契约（实现组件时对齐，缺失将导致对应测试 RED）：
 *   hero-section          Hero 区容器
 *   hero-bg-image         背景主视觉（next/image）
 *   hero-bg-fallback      背景图失败时的降级渐变容器
 *   hero-slogan           品牌标语
 *   hero-subtitle         副标题
 *   hero-search-input     搜索输入框
 *   hero-search-button    搜索按钮
 *   lang-switcher         语言切换器（home-layout 提供）
 *
 * 双语文案契约（visual-design.md / i18n 词典）：
 *   zh 标语「漫游中国，惊叹中国」；en 标语「Wander China, Wonder China」
 *   zh 副标题「真实旅人的中国笔记 · 深度城市攻略 · 随时在线的 AI 旅行搭子」
 *   zh placeholder「搜索城市、景点、攻略…」；en placeholder「Search cities, sights, guides…」
 *   zh 图片 alt「川西高原风光」；en 图片 alt「Western Sichuan highland scenery」
 */

/** Hero 背景主视觉所在图片域名（SC-06 拦截与 SC-07 资源断言共用，实现换域名时同步修改） */
const HERO_IMAGE_HOST = "images.unsplash.com";

test.beforeEach(async ({ page }: { page: Page }) => {
  await page.goto("/");
  await page.waitForLoadState("load");
});

test.describe("SC-01 页面加载渲染", () => {
  test("SC-01 | WHEN 用户访问首页 / → THEN 渲染 Hero 四要素齐全", async ({
    page,
  }: {
    page: Page;
  }) => {
    const hero = page.getByTestId("hero-section");
    await expect(hero).toBeVisible();
    await expect(page.getByTestId("hero-bg-image")).toBeVisible();
    await expect(page.getByTestId("hero-slogan")).toBeVisible();
    await expect(page.getByTestId("hero-subtitle")).toBeVisible();
    await expect(page.getByTestId("hero-search-input")).toBeVisible();
  });

  test("SC-01 | AND 背景图经 next/image 渲染（fill 模式 + 响应式 srcset/sizes）", async ({
    page,
  }: {
    page: Page;
  }) => {
    const img = page.getByTestId("hero-bg-image");
    await expect(img).toBeVisible();
    // next/image 渲染标记（fill 模式）
    await expect(img).toHaveAttribute("data-nimg", "fill");
    // sizes 配置生效（100vw），srcset 提供多档宽度资源
    await expect(img).toHaveAttribute("sizes", "100vw");
    const srcset = (await img.getAttribute("srcset")) ?? "";
    expect(srcset).toContain("w=");
  });

  test("SC-01 | AND 背景图带 blur 占位：加载中显示占位，加载完成后自然过渡", async ({
    page,
  }: {
    page: Page;
  }) => {
    // 延迟图片响应，保证可稳定观察到 blur 占位状态
    await page.route(`**/${HERO_IMAGE_HOST}/**`, async (route: Route) => {
      await new Promise((r) => setTimeout(r, 1500));
      await route.continue();
    });
    await page.reload({ waitUntil: "domcontentloaded" });

    const img = page.getByTestId("hero-bg-image");
    await expect(img).toBeVisible();
    // 占位状态：next/image 将 blurDataURL 注入 inline style 背景
    const style = (await img.getAttribute("style")) ?? "";
    expect(style).toContain("background-image");

    // 加载完成后自然过渡：图片完整加载（complete + naturalWidth > 0）
    await expect
      .poll(
        async () =>
          img.evaluate(
            (el: HTMLElement) =>
              (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0,
          ),
        { timeout: 15_000 },
      )
      .toBe(true);
  });

  test("SC-01 | AND 搜索框为空状态并展示当前语言 placeholder", async ({
    page,
  }: {
    page: Page;
  }) => {
    const input = page.getByTestId("hero-search-input");
    await expect(input).toBeVisible();
    await expect(input).toHaveValue("");
    // placeholder 随语言提供且非空（默认语言由 Cookie/Accept-Language 推断）
    await expect
      .poll(async () => (await input.getAttribute("placeholder"))?.trim() ?? "")
      .not.toBe("");
  });

  test("SC-01 | AND 背景图 alt 文本非空且随当前语言提供", async ({ page }: { page: Page }) => {
    const img = page.getByTestId("hero-bg-image");
    await expect(img).toHaveAttribute("alt", /.+/);
  });
});

test.describe("SC-02 语言切换联动", () => {
  test("SC-02 | WHEN 切换语言 → THEN 标语/副标题/placeholder/alt 更新 + Cookie lang 持久化 + 刷新保持", async ({
    page,
    context,
  }: {
    page: Page;
    context: import("@playwright/test").BrowserContext;
  }) => {
    // 固定初始语言为 en，消除环境差异
    await context.addCookies([{ name: "lang", value: "en", url: "http://localhost:3000" }]);
    await page.reload();
    await page.waitForLoadState("load");

    const slogan = page.getByTestId("hero-slogan");
    const subtitle = page.getByTestId("hero-subtitle");
    const input = page.getByTestId("hero-search-input");
    const img = page.getByTestId("hero-bg-image");

    await expect(slogan).toContainText("Wander China, Wonder China");
    await expect(input).toHaveAttribute("placeholder", "Search cities, sights, guides…");
    await expect(img).toHaveAttribute("alt", "Western Sichuan highland scenery");

    // WHEN：切换到中文
    await page.getByTestId("lang-switcher").click();

    // THEN：文案即时更新
    await expect(slogan).toContainText("漫游中国，惊叹中国");
    await expect(subtitle).toContainText("真实旅人的中国笔记");
    // AND：placeholder 同步切换（断言具体文案，而非仅非空）
    await expect(input).toHaveAttribute("placeholder", "搜索城市、景点、攻略…");
    // AND：图片 alt 随语言同步切换
    await expect(img).toHaveAttribute("alt", "川西高原风光");

    // AND：Cookie lang 持久化
    const cookies = await context.cookies();
    const langCookie = cookies.find((c) => c.name === "lang");
    expect(langCookie?.value).toBe("zh");

    // AND：刷新后保持
    await page.reload();
    await page.waitForLoadState("load");
    await expect(page.getByTestId("hero-slogan")).toContainText("漫游中国，惊叹中国");
  });
});

test.describe("SC-03 搜索提交", () => {
  test("SC-03 | WHEN 输入关键词并按 Enter → THEN 跳转至 /search?q=<关键词>", async ({
    page,
  }: {
    page: Page;
  }) => {
    const input = page.getByTestId("hero-search-input");
    await input.fill("beijing");
    await input.press("Enter");

    await page.waitForURL(/\/search\?q=beijing/);
    expect(new URL(page.url()).searchParams.get("q")).toBe("beijing");
  });

  test("SC-03 | WHEN 点击搜索按钮 → THEN 跳转至 /search?q=<关键词>", async ({
    page,
  }: {
    page: Page;
  }) => {
    const input = page.getByTestId("hero-search-input");
    await input.fill("guilin");
    await page.getByTestId("hero-search-button").click();

    await page.waitForURL(/\/search\?q=guilin/);
    expect(new URL(page.url()).searchParams.get("q")).toBe("guilin");
  });

  test("SC-03 | AND 关键词提交前经过 trim 处理", async ({ page }: { page: Page }) => {
    const input = page.getByTestId("hero-search-input");
    await input.fill("   chengdu   ");
    await input.press("Enter");

    await page.waitForURL(/\/search\?q=chengdu/);
    expect(new URL(page.url()).searchParams.get("q")).toBe("chengdu");
  });

  test("SC-03 | AND query 参数使用 encodeURIComponent 编码（中文正确）", async ({
    page,
  }: {
    page: Page;
  }) => {
    const input = page.getByTestId("hero-search-input");
    await input.fill("北京");
    await input.press("Enter");

    // encodeURIComponent("北京") === "%E5%8C%97%E4%BA%AC"
    await page.waitForURL(/\/search\?q=%E5%8C%97%E4%BA%AC/);
    const decoded = decodeURIComponent(new URL(page.url()).searchParams.get("q") ?? "");
    expect(decoded).toBe("北京");
  });

  test("SC-03 | AND 空格编码：关键词内部空格编码为 %20", async ({ page }: { page: Page }) => {
    const input = page.getByTestId("hero-search-input");
    await input.fill("new york");
    await input.press("Enter");

    // encodeURIComponent("new york") === "new%20york"
    await page.waitForURL(/\/search\?q=new%20york/);
    const decoded = decodeURIComponent(new URL(page.url()).searchParams.get("q") ?? "");
    expect(decoded).toBe("new york");
  });

  test("SC-03 | AND 特殊字符编码：& 与重音符号正确编码且可还原", async ({
    page,
  }: {
    page: Page;
  }) => {
    const input = page.getByTestId("hero-search-input");
    await input.fill("café & bar");
    await input.press("Enter");

    // encodeURIComponent("café & bar") === "caf%C3%A9%20%26%20bar"
    await page.waitForURL(/\/search\?q=caf%C3%A9%20%26%20bar/);
    const decoded = decodeURIComponent(new URL(page.url()).searchParams.get("q") ?? "");
    expect(decoded).toBe("café & bar");
  });
});

test.describe("SC-04 空输入拦截", () => {
  test("SC-04 | WHEN 纯空白输入按 Enter → THEN 不跳转 + 焦点保持 + 无页面刷新", async ({
    page,
  }: {
    page: Page;
  }) => {
    const input = page.getByTestId("hero-search-input");
    // 页面刷新标记：若发生整页刷新，window 上的标记会丢失
    await page.evaluate(() => {
      (window as unknown as { __noReloadMarker?: boolean }).__noReloadMarker = true;
    });

    await input.fill("   ");
    await input.press("Enter");

    // THEN：等待潜在跳转窗口期后确认 URL 未变化（避免假阳性）
    await page.waitForTimeout(800);
    expect(page.url()).toBe("http://localhost:3000/");
    // AND：焦点保持
    await expect(input).toBeFocused();
    // AND：无页面刷新
    expect(
      await page.evaluate(
        () => (window as unknown as { __noReloadMarker?: boolean }).__noReloadMarker,
      ),
    ).toBe(true);
  });

  test("SC-04 | WHEN 空输入点击搜索按钮 → THEN 不跳转且无页面刷新", async ({
    page,
  }: {
    page: Page;
  }) => {
    const input = page.getByTestId("hero-search-input");
    await page.evaluate(() => {
      (window as unknown as { __noReloadMarker?: boolean }).__noReloadMarker = true;
    });

    // 不输入任何内容，直接点击搜索按钮提交
    await page.getByTestId("hero-search-button").click();

    await page.waitForTimeout(800);
    expect(page.url()).toBe("http://localhost:3000/");
    expect(
      await page.evaluate(
        () => (window as unknown as { __noReloadMarker?: boolean }).__noReloadMarker,
      ),
    ).toBe(true);
    // 输入框仍为无关键词状态
    await expect(input).toHaveValue("");
  });
});

test.describe("SC-05 超长输入约束", () => {
  test("SC-05 | WHEN 输入超过 100 字符 → THEN 被 maxLength 限制在 100 字符 + 布局无溢出", async ({
    page,
  }: {
    page: Page;
  }) => {
    const input = page.getByTestId("hero-search-input");
    const longText = "a".repeat(120);
    // pressSequentially 模拟真实键入（走键盘事件，浏览器才执行 maxLength 约束；
    // fill() 为 JS 直接赋值会绕过 maxLength，不能用于验证该约束）
    await input.click();
    await input.pressSequentially(longText);

    const value = await input.inputValue();
    expect(value.length).toBe(100);
    expect(value).toBe("a".repeat(100));

    // AND：界面无溢出（Hero 区无水平滚动）
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasOverflow).toBe(false);
  });
});

test.describe("SC-06 背景图加载失败降级", () => {
  test("SC-06 | WHEN 背景主视觉请求失败 → THEN 显示海子深水后备渐变 + 文案与搜索框正常（不白屏）", async ({
    page,
  }: {
    page: Page;
  }) => {
    // 拦截图片域名请求模拟网络失败（需在导航前注册，故 reload 触发）
    await page.route(`**/${HERO_IMAGE_HOST}/**`, (route: Route) => route.abort());
    await page.reload();
    await page.waitForLoadState("load");

    // THEN：降级渐变容器可见，且携带 visual-design 约定的 from-teal-700 to-teal-800
    const fallback = page.getByTestId("hero-bg-fallback");
    await expect(fallback).toBeVisible();
    await expect(fallback).toHaveClass(/from-teal-700/);
    await expect(fallback).toHaveClass(/to-teal-800/);
    // AND：其余要素不受影响
    await expect(page.getByTestId("hero-slogan")).toBeVisible();
    await expect(page.getByTestId("hero-subtitle")).toBeVisible();
    await expect(page.getByTestId("hero-search-input")).toBeVisible();
  });
});

test.describe("SC-07 响应式布局", () => {
  test.describe("移动端", () => {
    test.use({ viewport: { width: 375, height: 667 } });

    test("SC-07 | WHEN 视口 < 640px（375×667）→ THEN 单列排版 + 移动端尺寸资源 + 无水平溢出", async ({
      page,
    }: {
      page: Page;
    }) => {
      const hero = page.getByTestId("hero-section");
      const slogan = page.getByTestId("hero-slogan");
      const subtitle = page.getByTestId("hero-subtitle");
      const searchInput = page.getByTestId("hero-search-input");
      await expect(hero).toBeVisible();
      await expect(slogan).toBeVisible();
      await expect(subtitle).toBeVisible();
      await expect(searchInput).toBeVisible();

      // AND：单列排版（标语 → 副标题 → 搜索框纵向依次排列）
      const [heroBox, sloganBox, subtitleBox, inputBox] = await Promise.all([
        hero.boundingBox(),
        slogan.boundingBox(),
        subtitle.boundingBox(),
        searchInput.boundingBox(),
      ]);
      expect(sloganBox).not.toBeNull();
      expect(subtitleBox).not.toBeNull();
      expect(inputBox).not.toBeNull();
      expect(subtitleBox!.y).toBeGreaterThanOrEqual(sloganBox!.y);
      expect(inputBox!.y).toBeGreaterThanOrEqual(subtitleBox!.y);

      // AND：mobile-first 字号基准（text-4xl = 36px，小于桌面 60px）
      const fontSize = await slogan.evaluate((el: HTMLElement) =>
        parseFloat(getComputedStyle(el).fontSize),
      );
      expect(fontSize).toBeLessThan(48);

      // AND：加载移动端尺寸资源（sizes=100vw → 375 视口请求 ≤1080 宽）
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
      const requestedWidths: number[] = [];
      page.on("request", (req) => {
        const match = req.url().match(/[?&]w=(\d+)/);
        if (req.url().includes(HERO_IMAGE_HOST) && match) requestedWidths.push(Number(match[1]));
      });
      await page.reload({ waitUntil: "load" });
      await expect(page.getByTestId("hero-bg-image")).toBeVisible();
      expect(requestedWidths.length).toBeGreaterThan(0);
      expect(Math.max(...requestedWidths)).toBeLessThanOrEqual(1080);

      // AND：无水平溢出
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(hasOverflow).toBe(false);
    });
  });

  test.describe("桌面端", () => {
    test.use({ viewport: { width: 1280, height: 720 } });

    test("SC-07 | WHEN 视口 ≥ 1024px（1280×720）→ THEN 高分辨率资源 + 更大字号与留白 + 无水平溢出", async ({
      page,
    }: {
      page: Page;
    }) => {
      const hero = page.getByTestId("hero-section");
      await expect(hero).toBeVisible();
      const img = page.getByTestId("hero-bg-image");
      await expect(img).toBeVisible();

      // AND：加载高分辨率资源（≥1200 宽）
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
      const requestedWidths: number[] = [];
      page.on("request", (req) => {
        const match = req.url().match(/[?&]w=(\d+)/);
        if (req.url().includes(HERO_IMAGE_HOST) && match) requestedWidths.push(Number(match[1]));
      });
      await page.reload({ waitUntil: "load" });
      await expect(page.getByTestId("hero-bg-image")).toBeVisible();
      expect(requestedWidths.length).toBeGreaterThan(0);
      expect(Math.max(...requestedWidths)).toBeGreaterThanOrEqual(1200);

      // AND：桌面更大字号（lg:text-6xl = 60px）与更大留白（lg:py-32 = 128px）
      const slogan = page.getByTestId("hero-slogan");
      const [heroBox, sloganBox] = await Promise.all([hero.boundingBox(), slogan.boundingBox()]);
      const fontSize = await slogan.evaluate((el: HTMLElement) =>
        parseFloat(getComputedStyle(el).fontSize),
      );
      expect(fontSize).toBeGreaterThanOrEqual(48);
      expect(sloganBox!.y - heroBox!.y).toBeGreaterThanOrEqual(100);

      // AND：无水平溢出
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(hasOverflow).toBe(false);
    });
  });
});

test.describe("SC-08 无障碍与键盘操作", () => {
  test("SC-08 | WHEN Tab 导航 → THEN 搜索框可聚焦 + Enter 提交 + aria-label 与按钮可访问名称齐备", async ({
    page,
  }: {
    page: Page;
  }) => {
    // AND：搜索框具备 aria-label
    const input = page.getByTestId("hero-search-input");
    await expect(input).toHaveAttribute("aria-label", /Search|搜索/);

    // AND：搜索按钮具备可访问名称（aria-label 或可见文本）
    const button = page.getByTestId("hero-search-button");
    const buttonAriaLabel = await button.getAttribute("aria-label");
    const buttonText = (await button.innerText().catch(() => "")).trim();
    expect(Boolean(buttonAriaLabel) || buttonText.length > 0).toBe(true);

    // WHEN：Tab 键导航（有限次数内聚焦搜索框，容忍 header 元素在前）
    let focused = false;
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press("Tab");
      if (await input.evaluate((el: HTMLElement) => el === document.activeElement)) {
        focused = true;
        break;
      }
    }
    expect(focused).toBe(true);

    // THEN：Enter 触发提交
    await input.fill("hangzhou");
    await input.press("Enter");
    await page.waitForURL(/\/search\?q=hangzhou/);
  });
});
