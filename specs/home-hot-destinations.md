# Spec: home-hot-destinations

> WanderChina 首页「热门景点」——城市级热门推荐卡片规格文档
>
> 技术栈：React + Next.js App Router · Tailwind CSS + shadcn/ui（Card、Skeleton）· next/image · mobile-first
>
> 视觉引用：`specs/visual-design.md`

## 1. 模块边界

### 包含

- **城市级热门卡片**（6–8 张）：封面图（next/image）、城市名（双语）、热度 rank 角标、浏览量展示
- **数据获取**：`GET /api/destinations/hot?limit=8`（Spring Boot 后端，种子数据入库；前端按契约 mock 先行）
- **热度指标可替换**：前端只消费 `viewCount` 字段；排序由后端保证（未来可切换 Wikimedia Pageviews 等指标，前端零改动）
- **加载态**：Skeleton 骨架屏（卡片形状占位，防止布局抖动）
- **失败降级**：接口失败显示「重试」按钮；重试仍失败则隐藏本区域（不阻塞其余单元）
- **空态**：返回空数组时隐藏本区域
- **响应式**：mobile-first——移动端横向滑动（2 列可见），桌面端 4 列网格
- **图片优化**：next/image，封面 `sizes` 适配断点，懒加载（首屏外区域）

### 不包含

- 热度算法与排序逻辑（后端职责，前端只展示）
- 城市攻略页本体；卡片点击跳转 `/guides/<slug>`（目标页属攻略平台单元）
- 景点级详情数据（如单景点介绍、门票）
- 收藏/点赞交互、个性化推荐

## 2. 核心场景

### SC-01 数据加载渲染（正常路径）

- **WHEN** 用户访问首页且接口正常
- **THEN** 请求 `GET /api/destinations/hot?limit=8`
- **AND** 按接口返回顺序渲染 6–8 张卡片，每张含封面图、城市名、rank 角标（1–N）、浏览量
- **AND** 加载期间先显示 Skeleton 骨架屏，数据就绪后平滑替换，无布局抖动

### SC-02 卡片跳转（正常路径）

- **WHEN** 用户点击某张卡片
- **THEN** 同标签页跳转 `/guides/<slug>`
- **AND** 跳转前无额外请求

### SC-03 热度指标可替换（正常路径）

- **WHEN** 后端更换热度指标（如切换 Wikimedia Pageviews）而 `viewCount` 字段契约不变
- **THEN** 前端无需改动，展示与排序自动跟随新数据
- **AND** 浏览量显示格式统一（如 12.3k / 1.2万）

### SC-04 接口失败重试（异常路径）

- **WHEN** 接口请求失败（超时 / 500）
- **THEN** 显示失败占位与「重试」按钮（双语）
- **AND** 点击重试重新请求；再次失败则隐藏本区域，其余单元不受影响

### SC-05 空数据（异常路径）

- **WHEN** 接口返回空数组
- **THEN** 隐藏本区域，不显示空态占位文案（避免首页空洞）

### SC-06 封面图加载失败（异常路径）

- **WHEN** 某卡片封面图请求失败
- **THEN** 显示 `brand-soft` 底色 + 城市名占位（visual-design 占位图约定）
- **AND** 卡片其余信息（城市名/rank/浏览量）正常展示

### SC-07 移动端布局（响应式路径）

- **WHEN** 视口宽度 < 640px
- **THEN** 卡片横向滑动容器（每次可见约 2 张），触屏可滑
- **WHEN** 视口宽度 ≥ 1024px
- **THEN** 4 列网格，等宽卡片

## 3. 数据结构

### 3.1 组件划分

| 组件 | 类型 | 职责 |
|---|---|---|
| `HotDestinations` | 服务端组件 | 区域容器：标题、数据获取（服务端 fetch）、卡片网格 |
| `DestinationCard` | 服务端组件 | 单卡：next/image 封面、城市名、rank、浏览量 |
| `HotDestinationsSkeleton` | 服务端组件 | 骨架屏占位 |

### 3.2 接口契约与 Props（TypeScript）

```ts
// 后端契约（种子数据阶段 mock 先行，字段不可随意变更）
interface HotDestination {
  id: string;            // 唯一标识
  slug: string;          // 路由段，对应 /guides/<slug>
  cityName: CityName;    // 双语城市名（{ zh, en }）
  coverImage: string;    // 封面 URL（域名在 next/image remotePatterns 白名单）
  viewCount: number;     // 热度指标（可替换：当前为浏览量，排序由后端保证）
}

interface CityName { zh: string; en: string; }

// HotDestinations Props
interface HotDestinationsProps {
  limit?: number;        // 默认 8，透传给 API
  currentLang: Lang;     // 当前语言（决定 cityName 取值与文案）
}
```

### 3.3 约束

| 字段/项 | 约束 |
|---|---|
| 接口 | `GET /api/destinations/hot?limit=8`；响应数组 6–8 项；按热度降序（后端保证） |
| `viewCount` | 非负整数；展示格式统一（<1000 原样，≥1000 用 k/万 缩写） |
| `coverImage` | next/image 渲染；懒加载（非首屏）；失败降级 `brand-soft` 占位 |
| rank 角标 | 1–N；前 3 名用 `brand-accent` 强调色，其余 `text-secondary` |
| 响应式 | 移动：横向滑动（2 卡可见）；桌面 `lg:grid-cols-4` |
| 失败策略 | 重试 1 次 → 隐藏区域；空数组直接隐藏 |
| 图片 | `sizes` 按断点配置；无需 `priority`（非 LCP 元素） |

## 4. 验收标准（ACCEPTANCE Checklist）

- [ ] 接口正常时渲染 6–8 张卡片，顺序与接口一致，含封面/城市名/rank/浏览量
- [ ] 加载期显示 Skeleton 骨架屏，数据就绪后平滑替换，无布局抖动
- [ ] 点击卡片跳转 `/guides/<slug>`（同标签页）
- [ ] mock 切换热度指标数据后前端零改动仍正确展示（契约不变验证）
- [ ] 接口失败显示双语「重试」按钮；重试失败后隐藏区域，其他单元正常
- [ ] 空数组响应时隐藏区域，无空态占位
- [ ] 封面图失败时显示 `brand-soft` 占位，卡片其余信息完整
- [ ] <640px 横向滑动（约 2 卡可见）；≥1024px 四列网格；无水平溢出
- [ ] 封面图均经 next/image 渲染且配置 sizes/懒加载，无 raw `<img>`
- [ ] `npm run build` 通过，无类型错误与 ESLint 告警
