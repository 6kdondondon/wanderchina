# wanderchina-homepage

## Why

WanderChina 已完成首页全部 8 份四段式规格文档（specs/ 目录），但代码实现为零。本变更将规格落地为可执行工程：初始化 Next.js 前端工程并按规格实现首页全部 7 个功能单元，让首页从文档走向可运行、可测试的代码。

## What Changes

- 新增 Next.js 前端工程（App Router + TypeScript + Tailwind CSS + shadcn/ui），位于项目内 `web/` 子目录
- 实现首页 7 个功能单元：全局框架、Hero 区、三大平台导航卡、8 城网格、热门城市卡、AI 悬浮入口、搜索页
- 落地双语机制（zh/en，Cookie `lang` 持久化，i18n 词典）
- 落地品牌视觉方案（川西灵感色板：海子青/金山金/雪山白，经幡点缀色组默认不启用）
- 图片全量走 next/image（priority/blurDataURL/remotePatterns 白名单）
- 热门城市卡接入 `GET /api/destinations/hot?limit=8` 契约（mock 先行，后端暂缓）
- 首页 `/` 页面组装 7 单元并渲染

## Capabilities

### New Capabilities

- `home-layout`: 全局 Header/Footer 与双语切换（Cookie lang 持久化、Accept-Language 推断）
- `homepage-hero`: 首页 Hero 区（品牌主视觉、双语标语副标题、搜索跳转、响应式、降级）
- `home-feature-nav`: 三大平台入口卡片（社区/攻略/AI，同站路由跳转）
- `home-city-grid`: 8 个 MVP 城市图标网格（双语城市名，跳转城市攻略页）
- `home-hot-destinations`: 城市级热门推荐卡片（热度字段可替换、骨架屏、失败降级）
- `home-ai-entry`: AI 助手悬浮唤起按钮（占位浮层、焦点管理）
- `home-search`: 搜索结果页（关键词回显、再次搜索、占位结果区）

### Modified Capabilities

（无，全部为新增能力）

## Impact

- 新增 `web/` Next.js 工程（package.json、next.config、tailwind 配置、src 目录）
- 新增 i18n 词典（zh/en）与视觉 Token 定义
- 依赖：@fission-ai/openspec 变更体系外，新增 React/Next.js 生态依赖（npm）
- 后端 API 契约 `GET /api/destinations/hot?limit=8` 仅定义不实现（后端暂缓）
- 治理文档（README）需补充前端工程运行方式
