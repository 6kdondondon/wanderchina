# 设计文档：wanderchina-homepage

## Context

- 现状：项目仅有治理骨架与 specs/ 目录下 8 份四段式规格文档（visual-design + 7 个单元），无任何前端代码。
- 约束：Superpowers 工作流要求 TDD；OpenSpec 要求先规格后代码（见 proposal 与 specs/）；后端 API（Spring Boot）改造暂缓，本变更前端先行。
- 环境：Node.js 22（已确认 v22.16.0），npm 10.9.2。

## Goals / Non-Goals

**Goals:**
- 在 `web/` 子目录初始化 Next.js 工程，实现首页 7 单元 + 视觉 Token + i18n
- 每个单元按四段式 Spec 的验收清单可独立验证
- 热门城市卡按 API 契约 mock 先行

**Non-Goals:**
- 后端 API 实现（Spring Boot 改造暂缓）
- 社区帖子、AI 对话、城市攻略页内容
- 生产部署（Docker/CI/CD）

## Decisions

| 决策 | 选择 | 备选项与理由 |
|---|---|---|
| 工程位置 | 项目内 `web/` 子目录 | 与治理层（openspec/.qoder）同仓，符合 monorepo 演进 |
| 初始化方式 | `create-next-app`（TypeScript + App Router + Tailwind）后按需加 shadcn/ui | 手动搭架易遗漏 App Router 细节，官方脚手架最快 |
| i18n 方案 | 自研轻量词典 + Cookie `lang` | next-intl 功能全但对 7 单元过度；Cookie 方案已定（探索决策） |
| 视觉 Token | CSS 变量（`--brand-primary` 等）映射 Tailwind 配置 | 单源维护，组件与配置解耦 |
| 数据获取 | 服务端组件 fetch + mock（MSW 或 mock JSON） | hot-destinations 用 mock JSON 起步，契约层隔离，后端就绪后仅换 baseURL |
| 测试策略 | Vitest + React Testing Library（组件/交互）+ Playwright（跳转冒烟） | 场景覆盖验收清单；单元级 TDD 先行 |
| 组件组织 | `web/src/components/<unit>/`，一单元一目录 | 与 OpenSpec capability 一一对应，便于独立评审 |
| 图片 | Unsplash 直链 + next/image remotePatterns | 素材方案已定；首版直链起步，CDN 后续替换 |

## Risks / Trade-offs

- [create-next-app 最新版可能启用 Turbopack/React 19 特性] → 锁定 next 稳定版本（14.x/15.x 由脚手架默认），遇坑回退保守配置
- [Unsplash 直链图片外链失效风险] → 占位降级已入 Spec（渐变/浅滩水色），不影响核心验收
- [Cookie i18n 对 SEO 双语索引不利] → 已记录为探索期接受的取舍；未来升级 URL 前缀方案仅影响 home-layout 与页面级 metadata
- [mock 与真实 API 切换时的契约漂移] → 契约类型定义独立文件（types/destination.ts），mock 与真实实现共用同一接口类型

## Migration Plan

无存量系统。回滚即移除 `web/` 目录；治理层（openspec/.qoder）不受影响。
