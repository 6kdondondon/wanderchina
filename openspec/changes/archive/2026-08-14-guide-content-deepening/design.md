# 设计文档：guide-content-deepening

## Context

- 模块一（city-content-backend）已归档：`server/` Spring Boot 4.1 纯 REST、8 城内容 JSON fail-fast 加载、`GET /api/cities/{slug}` 返回城市元数据 + 景点数组；攻略页渲染封面 hero + 景点卡网格
- 本变更为 M2 搜索的前置（解读二）：先有深内容，搜索才有结果可召回
- 约束沿用：TDD、先规格后代码、YAGNI/DRY、规模小成本低、仅本地联调、海外优先（英文第一质量）
- 验收基调：偏向内容质量（文案地道、板块齐全），工程形态为内容质量的载体

## Goals / Non-Goals

**Goals:**

- 每城 `guide` 四板块（行程/交通/美食/实用信息）双语内容落地并通过 fail-fast 校验
- 攻略页板块区渲染（固定顺序）+ 图片 lightbox 交互
- 内容文件 schema 明确，8 城 guide 内容可独立 review（内容即代码）

**Non-Goals:**

- 行程规划器（可交互编排/收藏行程）、地图、交通时刻表实时数据
- 攻略内容写操作与后台管理、内容版本化
- 搜索、AI、社区等后续模块

## Decisions

| 决策 | 选择 | 理由与备选 |
|---|---|---|
| 数据形态 | 扩展现有城市 JSON：`City` 新增 `guide` 字段，guide 内联在每城文件中 | 用户确认「深化内进行扩展」；guide 与城市一一对应，无跨城复用价值。备选独立 `guide.json` + 新端点否决（管理成本翻倍、YAGNI） |
| guide schema | `Guide{ itinerary: PlanSet[], transport: Section, food: Section, practical: Section }`；行程为 `PlanSet{ days: 1\|3, days: DayItem[] }`，`DayItem{ day, title: Localized, highlights: string[]（景点名引用）, note: Localized }`；交通/实用信息为 `Section{ title: Localized, items: Item[] }`，`Item{ label: Localized, detail: Localized }`；美食为 `Section{ title: Localized, intro: Localized, mustTry: MustTry[] }`，`MustTry{ name: Localized, why: Localized }` | 统一 Section/Item 骨架降低前端渲染复杂度；行程用结构体（天+主题+景点引用）而非纯文本，支撑未来搜索按景点召回。备选全纯文本段落否决（搜索前置需求无法召回结构化信息） |
| 校验规则 | fail-fast 扩展：guide 非空；四板块 title/正文 zh/en 非空；行程 days 取值 1\|3 且每天 highlights 至少 1 条 | 与既有 fail-fast 理念一致，内容错误在启动时暴露而非运行期 |
| 内容生产 | 8 城 × 4 板块由 AI 全权生成，英文优先质量（地道、具体、避免模板化句式），中文保底非空；行程每天引用该城 5 景点中的真实景点名 | 沿用 M1 内容生产范式；景点引用闭环保证行程与景点卡互证 |
| lightbox | 自研轻量组件（`"use client"` + 固定遮罩 + 大图 + 点击遮罩/关闭按钮关闭 + 图片 onError 双语占位），不引入第三方库 | 需求仅是「点开自动呈现」，第三方 lightbox 库属过度依赖；备选 next/image 扩展或 shadcn dialog 否决（前者不提供 lightbox，后者引入额外依赖链） |
| 前端结构 | 攻略页按「行程 → 交通 → 美食 → 实用信息」顺序渲染 `GuideSection` 区块（服务端组件），景点卡与封面图接入 lightbox 触发（客户端交互） | 板块区为静态内容走服务端渲染（SEO 友好，与既有攻略页架构一致）；lightbox 是纯客户端交互，独立组件封装 |
| 测试策略 | 后端：guide 完整性校验单测（缺 guide/缺板块/行程非法 → fail-fast）+ 详情契约测试扩展（响应含 guide 四板块）；前端：lightbox 交互组件测试 + `npm run build` 类型校验 | 沿用 M1 测试分层；内容质量验收靠人工 review 8 城 JSON（AI 生成 + 逐城对照验收清单） |

## Risks / Trade-offs

- [guide 内容量大（8 城 × 4 板块双语）易漏填/机翻感] → fail-fast 校验兜底结构完整性；文案质量单列 review 任务（每城一段落地即验证）
- [schema 扩展使旧测试夹具失效] → 测试目录 `content-ok/cities/*.json` 同步补充 guide 字段（本变更任务含夹具更新）
- [lightbox 无障碍与移动端体验] → 关闭交互最小集（遮罩/按钮点击）；大图用 `images.unsplash.com` 的 w=1600 参数，加载失败占位双语提示
- [行程引用景点名与景点数组不一致] → 校验规则：highlights 元素必须命中该城景点名（zh 或 en 其一），不一致 fail-fast

## Migration Plan

- 无存量数据迁移：8 城 JSON 文件就地扩展 guide 字段；回滚 = 还原 JSON 与攻略页组件到模块一版本
- 联调顺序：`mvn test` 全绿 → 启动 8080 → web dev → 逐城浏览攻略页四板块 + lightbox 冒烟
- 测试夹具更新先于生产内容（先改夹具过测试，再逐城补内容）
