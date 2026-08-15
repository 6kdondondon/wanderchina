# city-content-backend

## Why

WanderChina 首页前端已按 8 份规格完成实现，但数据全部来自 mock：热门城市卡读取内存数组，`/guides/[slug]` 攻略页是「即将上线」占位。城市内容是旅行站点的内容根基，现在启动后端开发，以城市内容模块为第一个后端模块，跑通前后端联调的最小闭环。

## What Changes

- 新增 `server/` Spring Boot 纯 REST 工程（Java 21 + Maven 单模块，无 Thymeleaf、无数据库）
- **修订 `init-springboot-skeleton` 的 Thymeleaf 服务端渲染选型**：该变更从未开始实现（0/17 任务），其能力由本变更以「纯 REST + JSON 内容」形态承接替换，旧变更随后归档
- 城市内容以 JSON 内容文件管理（8 城 × 每城 4~6 个景点，zh/en 双语），应用启动时 fail-fast 加载入内存
- 新增三个只读查询 API：
  - `GET /api/destinations/hot?limit=8`（既有契约，替换前端 mock）
  - `GET /api/cities`
  - `GET /api/cities/{slug}`（城市详情 + 景点数组）
- 响应风格：成功直接返回数据；失败返回统一错误体 `{ code, message }`，code 为预定义枚举（`CITY_NOT_FOUND` / `BAD_REQUEST` / `INTERNAL_ERROR` / `NOT_FOUND`），不泄漏堆栈
- 前端联调：`next.config.ts` 增加 dev rewrites 代理（`/api/*` → `http://localhost:8080`）；`destinations.ts` 由 mock 切换为真实 fetch；`/guides/[slug]` 由占位页升级为城市详情页（封面、双语简介、景点卡片网格）；默认语言回退值由 zh 调整为 en（海外为主定位，与 `wanderchina-homepage` 的 i18n 默认行为交叉调整）
- 更新 `openspec/config.yaml` context 段：技术栈从「未绑定」固化

## Capabilities

### New Capabilities

- `backend-bootstrap`: 后端工程骨架能力——纯 REST 应用启动与健康检查、JSON 内容文件 fail-fast 加载、统一错误响应、与 Next.js 的 dev 联调代理契约
- `city-content`: 城市内容查询能力——热门城市、城市列表、城市详情与景点，全部只读、双语、按热度/推荐序

### Modified Capabilities

（无。`init-springboot-skeleton` 声明的 `web-app-bootstrap` / `data-persistence` 能力从未实现，本变更以新能力替代其定位，旧变更归档时不再保留其 delta spec）

## Impact

- 新增 `server/` Maven 单模块工程（pom.xml、src/main/java、src/main/resources/content/cities/*.json、src/test/java）
- 修改 `web/next.config.ts`（rewrites）、`web/src/lib/data/destinations.ts`（真实 fetch）、`web/src/app/guides/[slug]/page.tsx` 及新增城市详情相关前端组件、`web/src/lib/i18n/cookies.ts`（inferLang 回退值 zh → en）
- 更新 `openspec/config.yaml`（技术栈固化）
- 归档 `init-springboot-skeleton` 变更（任务未开始，无实现可回滚）
- 无数据库、无第三方付费服务；本地联调成本为零（仅 JDK 21 + Maven 3.9+）
