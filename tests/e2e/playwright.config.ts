import { defineConfig } from "@playwright/test";

/**
 * Playwright 配置：homepage-hero E2E
 * - 测试 URL：http://localhost:3000
 * - 桌面端默认视口 1280×720；移动端 375×667 在 spec 内按 describe 覆盖
 * - 单个测试超时 30 秒；断言超时 10 秒
 * - 测试失败自动截图（only-on-failure）并保留 trace/video
 */
export default defineConfig({
  testDir: ".",
  testMatch: "**/*.spec.ts",
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  retries: 0,
  reporter: [["list"]],
  outputDir: "test-results",
  use: {
    baseURL: "http://localhost:3000",
    viewport: { width: 1280, height: 720 },
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    trace: "retain-on-failure",
  },
});
