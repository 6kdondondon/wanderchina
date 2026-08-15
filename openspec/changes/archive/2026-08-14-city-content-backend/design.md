# 设计文档：city-content-backend

## Context

- 前端 `web/` 已完成（Next.js 16 App Router，7 个首页单元），热门城市卡契约 `GET /api/destinations/hot?limit=8` 已写入 `home-hot-destinations` spec，当前以 mock 数据运行；`/guides/[slug]` 为占位页
- `init-springboot-skeleton` 变更选型为 Thymeleaf 服务端渲染，与 Next.js 消费 JSON API 的形态冲突，且从未实现（0/17 任务）
- 约束：TDD（先失败测试后实现）、先规格后代码、YAGNI/DRY、规模小成本低、仅本地联调、内容呈现尽可能美观

## Goals / Non-Goals

**Goals:**

- `server/` 纯 REST 工程的最小闭环：三条查询 API + 内容文件 fail-fast 加载 + 统一错误响应
- 内容文件 schema 清晰，8 城内容可独立 review（内容即代码）
- 前端 mock → 真实 API 无缝切换，`/guides/[slug]` 呈现完整城市内容

**Non-Goals:**

- 内容写操作与后台管理界面、数据库、缓存层（内存 Map 足够）、认证/权限、搜索、AI 助手
- 生产部署（CDN、Docker、CI 发布）、图片自托管

## Decisions

| 决策 | 选择 | 理由与备选 |
|---|---|---|
| 后端形态 | 纯 REST JSON（修订 skeleton：移除 Thymeleaf） | 前端为 Next.js 消费 JSON；Thymeleaf 无消费方。备选「两套渲染共存」否决（YAGNI） |
| 框架基线 | Spring Boot 4.1.x + Java 21 + Maven 单模块 | 沿用 skeleton 已论证的版本基线；工程目录由项目根 `src/` 调整为 `server/`（与 `web/` 同级对称） |
| 依赖 | starter-web + starter-actuator + starter-test（含 Jackson） | 无 JPA/H2/Thymeleaf；静态内容不引入数据库。备选保留 H2 否决（无动态写需求，属过度设计） |
| 内容存储 | classpath JSON 文件 `resources/content/cities/{slug}.json`，启动时 Jackson 解析为 record 并注入内存 Map，fail-fast | 内容即代码：Git review、零运维成本；备选 YAML 配置否决（内容量大时可读性差） |
| 内容 schema | City{ id, slug, cityName{zh,en}, coverImage, description{zh,en}, viewCount, attractions[] }；Attraction{ id, name{zh,en}, category, description{zh,en}, image } | 城市字段与前端 `HotDestination` 契约完全兼容（id/slug/cityName/coverImage/viewCount） |
| 响应风格 | 成功直接返回数据；失败统一错误体 `{ code, message }`，code 预定义枚举：`CITY_NOT_FOUND` / `BAD_REQUEST` / `INTERNAL_ERROR` / `NOT_FOUND`（未匹配路由） | 不破坏 `home-hot-destinations` spec「响应数组」契约；错误由 `@RestControllerAdvice` 统一处理，404/5xx 同构；枚举使前端可精确分支处理 |
| limit 参数 | 缺省/非法 → 默认 8；超出总数 → 返回全部 | 只读内容接口宽容处理，前端零校验成本 |
| 联调方式 | `next.config.ts` rewrites：`/api/*` → `http://localhost:8080/api/*`，前端 fetch 相对路径 | 同源代理免 CORS；备选后端 CORS 配置否决（dev 场景多余） |
| 攻略页 | Next.js 服务端组件 fetch 后端（`cache: "no-store"`），渲染城市封面 hero + 双语简介 + 景点卡网格（复用视觉 Token 与卡片视觉语言） | 与现有 App Router 架构一致；备选客户端 fetch 否决（首屏 SEO 与加载体验差） |
| 目标市场与语言 | 海外为主：英文文案为第一质量目标（描述地道、避免机翻感），中文保底但保持非空；Unsplash 全球 CDN 契合海外场景；默认语言回退值（无 Cookie 且无 Accept-Language）在本变更内由 zh 调整为 en | 市场定位影响内容生产优先级；生产部署区域仍为 Non-Goal |
| 内容生产方式 | 8 城 × 每城 5 景点双语文案由 AI 全权生成首版，后续迭代 | 启动最快；补偿措施：文案力求具体（避免模板化句式），景点选择紧扣每城最知名地标 |
| 测试策略 | MockMvc（端点契约、limit 处理、404 错误体）+ `@SpringBootTest` 启动冒烟 + 内容加载失败用例 | 沿用 skeleton 测试分层理念，去除 JPA 层 |
| 8 城内容 | 每城 5 个景点（双语，英文优先质量）；景点图片复用优先：每城最知名景点直接复用已验证的城市封面 URL（故宫/兵马俑/漓江/熊猫/外滩/西湖/洪崖洞/园林），其余景点实现时按「当地最热门地标」策略补充新图（Unsplash，域名已在白名单）；热度沿用前端 mock 的 viewCount 数值 | 美观优先：内容质量 > 数量；复用已验证 URL 减少选图成本与失效风险 |

## Risks / Trade-offs

- [Spring Boot 4.1 较新，第三方 starter 可能未跟进] → 仅用官方 starter，风险低（沿用 skeleton 论证）
- [手写内容 JSON 易出错] → 启动 fail-fast + schema 明确 + 单测覆盖非法文件用例
- [景点图片 URL 未来可能失效] → 前端 `DestinationCard` 已有 onError 占位降级；后端仅存 URL 不代理
- [dev rewrites 仅开发环境生效] → 生产部署形态本变更不承诺（Non-Goal），由后续提案处理 `NEXT_PUBLIC_API_BASE`
- [后端未启动时攻略页服务端 fetch 报错] → 攻略页增加 error 边界，展示双语「内容暂不可用」提示

## Migration Plan

- 无存量系统，`server/` 为全新工程；联调顺序：`mvn test` 全绿 → 启动 8080 → 启动 web dev（rewrites 生效）→ 首页热门卡 + 8 城攻略页冒烟
- 回滚：删除 `server/` 并还原 `destinations.ts` mock 版本（mock 逻辑在变更中保留为注释参考）
