# Spec: home-feature-nav

> WanderChina 首页「功能导航栏」——三大平台入口卡片规格文档
>
> 技术栈：React + Next.js App Router · Tailwind CSS + shadcn/ui（Card、Badge 可用）· mobile-first
>
> 视觉引用：`specs/visual-design.md`；文案双语进 i18n 词典

## 1. 模块边界

### 包含

- **三张平台入口卡片**：旅游社区（Travel Community）、景点攻略（City Guides）、AI 助手（AI Assistant）
- 每张卡片：lucide-react 图标 + 标题 + 一句话描述，点击跳转同站路由
- **双语文案**：随语言切换即时更新（标题/描述）
- **响应式**：mobile-first——移动端纵向堆叠（3 行 1 列），桌面端 3 列并排
- **悬停交互**：hover 阴影加深 + 轻微上浮（visual-design 约定）
- **无障碍**：整卡为可聚焦链接（role/link），图标 aria-hidden，卡片具备可访问名称

### 不包含

- 三大平台页面本体（/community、/guides、/ai 的内容）
- 移动端全局导航（此区域是首页内容区的入口卡，非全局导航）
- 卡片统计数字（如帖子数、攻略数）、动态数据
- 埋点

## 2. 核心场景

### SC-01 三卡渲染（正常路径）

- **WHEN** 用户访问首页
- **THEN** 渲染三张入口卡：旅游社区、景点攻略、AI 助手
- **AND** 每张卡包含图标、标题、一句话描述，顺序固定（社区 → 攻略 → AI）
- **AND** 文案为当前语言

### SC-02 卡片跳转（正常路径）

- **WHEN** 用户点击任一卡片
- **THEN** 同标签页跳转对应路由：社区 `/community`、攻略 `/guides`、AI `/ai`
- **AND** 跳转前无任何拦截或额外请求

### SC-03 双语切换（正常路径）

- **WHEN** 用户切换语言（zh ↔ en）
- **THEN** 三卡标题与描述即时更新为对应语言
- **AND** 卡片布局不因文案长度变化而错位（标题≤2 行截断）

### SC-04 移动端布局（响应式路径）

- **WHEN** 视口宽度 < 640px
- **THEN** 三卡纵向堆叠、全宽，间距 `gap-4`
- **WHEN** 视口宽度 ≥ 1024px
- **THEN** 三卡并排等宽（`grid-cols-3`），间距 `gap-6`

### SC-05 键盘与读屏（无障碍路径）

- **WHEN** 用户使用 Tab 键导航
- **THEN** 三卡按顺序可聚焦，Enter 触发跳转
- **AND** 读屏器可读出「标题 + 描述」；图标被 aria-hidden 跳过

### SC-06 图标资源缺失（异常路径）

- **WHEN** 某卡片图标组件加载失败
- **THEN** 显示默认占位图标（如 Circle 图标），卡片其余内容正常
- **AND** 无布局抖动或报错

## 3. 数据结构

### 3.1 组件划分

| 组件 | 类型 | 职责 |
|---|---|---|
| `FeatureNav` | 服务端组件 | 渲染三卡容器与网格布局 |
| `FeatureCard` | 服务端组件 | 单卡渲染（图标、标题、描述、链接），内部用 Next.js `Link` |

### 3.2 Props 定义（TypeScript）

```ts
// FeatureNav：无外部 Props，数据来自 i18n 词典 + 静态配置
interface FeatureCardData {
  key: "community" | "guides" | "ai"; // 卡片标识（决定图标与路由）
  icon: LucideIcon;                    // lucide-react 图标组件
  title: string;                       // 当前语言标题
  description: string;                 // 当前语言一句话描述
  href: "/community" | "/guides" | "/ai";
}

// 文案（i18n 词典）
// zh: 社区「分享旅程，发现真实故事」；攻略「8 城深度攻略，行程轻松规划」；AI「随时在线的中国旅行搭子」
// en: "Share journeys, discover real stories" / "In-depth guides for 8 cities, plan with ease" / "Your always-on China travel companion"
```

### 3.3 约束

| 字段/项 | 约束 |
|---|---|
| 卡片顺序 | 固定：社区 → 攻略 → AI |
| 路由 | 仅同站三路由；使用 Next.js `Link` 组件 |
| 图标 | lucide-react；尺寸 `size-10`；颜色 `brand-primary`；加载失败降级为占位图标 |
| 文案长度 | 标题 ≤ 2 行（`line-clamp-2`）；描述 ≤ 2 行；过长截断显示省略号 |
| 卡片视觉 | `rounded-2xl`、`shadow-sm`、hover `shadow-md` + 上浮 2px、`bg-surface` |
| 网格 | 移动 `grid-cols-1 gap-4`；桌面 `lg:grid-cols-3 gap-6` |

## 4. 验收标准（ACCEPTANCE Checklist）

- [ ] 首页渲染三张入口卡，顺序为社区 → 攻略 → AI，图标/标题/描述齐全
- [ ] 点击每张卡分别跳转 `/community`、`/guides`、`/ai`（同标签页）
- [ ] 切换 zh/en 后三卡标题与描述即时更新，布局不错位
- [ ] <640px 三卡纵向全宽堆叠；≥1024px 三列等宽；无水平溢出
- [ ] Tab 可依次聚焦三卡，Enter 触发跳转；读屏可读出标题与描述
- [ ] 图标组件加载失败时显示占位图标，其余内容不受影响
- [ ] 视觉符合 visual-design（圆角、阴影、hover 上浮、品牌色图标）
- [ ] `npm run build` 通过，无类型错误与 ESLint 告警
