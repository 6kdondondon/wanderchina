# guide-content-deepening

## Why

攻略页目前只有「城市简介 + 5 张景点卡」，信息深度撑不起「深度攻略」的定位——海外用户真正需要的是怎么玩（行程）、怎么去（交通）、吃什么（美食）、注意什么（实用信息）。同时这是 M2 搜索的前置：先有深内容，搜索模块上线后才有足够的结果可召回与展示。

## What Changes

- 城市内容 JSON schema 扩展：每城新增 `guide` 板块，含行程建议（1 日/3 日）、交通、美食、实用信息四个子板块，全部 zh/en 双语
- `GET /api/cities/{slug}` 响应体扩展 `guide` 对象（**非破坏性**：现有字段与前端 `HotDestination` 契约不变，仅新增）
- 启动 fail-fast 校验扩展：`guide` 板块的 zh/en 字段非空、行程天数条目非空
- 前端攻略页在景点网格下方新增四个内容板块区（行程/交通/美食/实用信息），沿用现有视觉 Token 与卡片语言
- 攻略页图片交互：点击封面与景点图打开 lightbox 自动呈现大图（含失败降级占位）
- 8 城 × 4 板块双语文案由 AI 全权生成，英文为第一质量目标（地道、避免机翻感），中文保底非空

## Capabilities

### New Capabilities

- `guide-content`: 攻略内容能力——城市攻略四大板块（行程/交通/美食/实用信息）的双语内容查询与页面呈现，含图片 lightbox 交互

### Modified Capabilities

- `city-content`: 城市详情接口的响应契约扩展——`GET /api/cities/{slug}` 新增 `guide` 结构（行程/交通/美食/实用信息），内容文件校验规则同步扩展

## Impact

- 后端：`server/src/main/resources/content/cities/*.json`（8 城内容扩展）、`City`/`ContentService` 等 Java 类（schema 与校验扩展）、`CityContentApiTest` 契约测试扩展
- 前端：`web/src/app/guides/[slug]/page.tsx`（新增板块区）、新增 lightbox 组件、`web/src/types/city.ts` 类型扩展、i18n 词典新增板块标题与 lightbox 文案
- 无新增依赖：lightbox 用现有 React/Tailwind 实现，不引入第三方组件库
- 无数据库、无第三方服务；本地联调成本为零
