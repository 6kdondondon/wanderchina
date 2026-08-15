import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.tsx"],
    globals: true,
    include: ["src/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.test.{ts,tsx}", "src/types/**"],
      reporter: ["text", "json-summary"],
      // 企业 MVP 门禁(当前实测 79.95/77.11/75.4/66.17,留 6~10 点余量;随测试补充继续上调)
      thresholds: {
        lines: 70,
        statements: 65,
        functions: 65,
        branches: 60,
      },
    },
  },
});
