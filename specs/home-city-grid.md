# Spec: home-city-grid

> WanderChina 首页「城市快速入口」——8 个 MVP 城市图标网格规格文档
>
> 技术栈：React + Next.js App Router · Tailwind CSS · lucide-react 图标 · mobile-first
>
> 视觉引用：`specs/visual-design.md`

## 1. 模块边界

### 包含

- **8 个 MVP 城市图标网格**：北京、上海、西安、成都、杭州、桂林、重庆、苏州（定稿清单）
- 每项：城市代表图标 + 双语城市名，点击跳转对应城市攻略页
- **响应式**：mobile-first——移动端 4 列 2 行，桌面端 4 列 2 行或 8 列 1 行（依视觉定稿，Spec 基线：移动 4 列，桌面 8 列）
- **双语城市名**：随语言切换即时更新
- **悬停交互**：图标底色变 `brand-soft`、轻微上浮
- **无障碍**：每项为可聚焦链接，图标 aria-hidden，可访问名称含城市名

### 不包含

- 城市攻略页本体（`/guides/<city-slug>` 内容属攻略平台单元）
- 城市图片封面（属 home-hot-destinations；本单元仅图标网格）
- 城市热度/排序（固定清单顺序，非动态排序）
- 城市搜索、城市收藏、最近访问

## 2. 核心场景

### SC-01 网格渲染（正常路径）

- **WHEN** 用户访问首页
- **THEN** 渲染 8 个城市项，顺序固定（北 → 上 → 西 → 成 → 杭 → 桂 → 渝 → 苏）
- **AND** 每项展示代表图标与当前语言城市名

### SC-02 城市跳转（正常路径）

- **WHEN** 用户点击某城市项
- **THEN** 同标签页跳转 `/guides/<city-slug>`（如北京 → `/guides/beijing`）
- **AND** 跳转前无额外请求

### SC-03 双语切换（正常路径）

- **WHEN** 用户切换语言
- **THEN** 8 项城市名即时切换（Beijing ↔ 北京 等）
- **AND** 网格布局不错位（城市名 ≤ 2 行截断）

### SC-04 响应式布局（响应式路径）

- **WHEN** 视口宽度 < 640px
- **THEN** 网格 4 列 2 行，项宽均分，无水平溢出
- **WHEN** 视口宽度 ≥ 1024px
- **THEN** 网格 8 列 1 行
- **AND** 640–1023px 间按 4 列布局

### SC-05 键盘与读屏（无障碍路径）

- **WHEN** 用户使用 Tab 键导航
- **THEN** 8 项按顺序可聚焦，Enter 触发跳转
- **AND** 读屏器可读出城市名；图标被 aria-hidden 跳过

### SC-06 未知城市项（异常路径）

- **WHEN** 城市数据中出现未知 city-slug（配置错误）
- **THEN** 该项降级为 `/guides/<slug>` 直跳（不做白名单拦截，避免阻塞渲染）
- **AND** 其余城市项正常渲染，控制台给出 warning

## 3. 数据结构

### 3.1 组件划分

| 组件 | 类型 | 职责 |
|---|---|---|
| `CityGrid` | 服务端组件 | 渲染 8 城网格容器 |
| `CityGridItem` | 服务端组件 | 单项渲染（图标 + 城市名 + 链接），内部用 Next.js `Link` |

### 3.2 Props 定义（TypeScript）

```ts
// 城市清单：静态常量（8 项定稿），后续可迁移为接口数据
interface CityEntry {
  slug: string;          // 路由段：beijing / shanghai / xian / chengdu / hangzhou / guilin / chongqing / suzhou
  icon: LucideIcon;      // 城市代表图标
  name: CityName;        // 双语城市名
}

interface CityName {
  zh: string;            // 北京、上海、西安、成都、杭州、桂林、重庆、苏州
  en: string;            // Beijing、Shanghai、Xi'an、Chengdu、Hangzhou、Guilin、Chongqing、Suzhou
}

// CityGrid：无外部 Props，数据来自静态清单 + i18n 词典
// CityGridItem Props：{ city: CityEntry; currentLang: Lang }
```

### 3.3 约束

| 字段/项 | 约束 |
|---|---|
| 清单 | 8 城定稿；顺序固定；slug 与 `/guides/<slug>` 路由约定一致 |
| 图标 | lucide-react，尺寸 `size-8`；颜色 `brand-primary`；底色 hover `brand-soft` |
| 城市名 | 双语；≤ 2 行（`line-clamp-2`），过长省略号 |
| 网格 | 移动 `grid-cols-4 gap-4`；桌面 `lg:grid-cols-8 gap-4` |
| 跳转 | Next.js `Link` 至 `/guides/<slug>`；同标签页 |
| 失败降级 | 未知 slug 不阻断渲染，控制台 warning（SC-06） |

## 4. 验收标准（ACCEPTANCE Checklist）

- [ ] 首页渲染 8 个城市项，顺序与定稿清单一致，图标与城市名齐全
- [ ] 点击每项跳转对应 `/guides/<slug>`（8 条路由逐一验证）
- [ ] 切换 zh/en 后 8 个城市名即时更新，布局不错位
- [ ] <640px 为 4 列 2 行；≥1024px 为 8 列 1 行；中间断点无水平溢出
- [ ] Tab 可依次聚焦 8 项，Enter 触发跳转；读屏可读出城市名
- [ ] 未知 slug 数据下其余项正常渲染且仅输出 warning
- [ ] 视觉符合 visual-design（图标品牌色、hover 上浮与底色）
- [ ] `npm run build` 通过，无类型错误与 ESLint 告警
