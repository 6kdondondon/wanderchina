# Spec: homepage-hero

> WanderChina 首页 Hero 区（品牌首屏）规格文档
>
> 技术栈：React + Next.js App Router · Tailwind CSS + shadcn/ui · mobile-first · next/image
>
> 视觉引用：`specs/visual-design.md`（海子青/金山金/雪山白 Token、字体、素材方案）

## 1. 模块边界

### 包含

- **品牌主视觉**：Hero 背景图（next/image 渲染，`priority` 优先加载，blur 占位过渡）
- **品牌标语**：主标语（双语，如 EN "Wander China, Wonder China" / ZH "漫游中国，惊叹中国"）
- **副标题**：一句话价值陈述（双语，如 EN "Real stories, in-depth city guides, and an AI travel companion, all in one place." / ZH "真实旅人的中国笔记 · 深度城市攻略 · 随时在线的 AI 旅行搭子"）
- **搜索框**：输入关键词 → 提交 → 路由跳转 `GET /search?q=<keyword>`（仅跳转，搜索页本体不在本单元）
- **双语联动**：随全局语言切换，标语/副标题/placeholder 同步更新
- **响应式**：mobile-first 布局与图片资源适配（<640px 移动 / 640–1023px 平板 / ≥1024px 桌面）
- **交互细节**：trim 空值拦截、最大长度约束、Enter 提交、aria 无障碍标注

### 不包含

- 搜索结果页（`/search`）及其任何功能
- 搜索联想词 / 自动补全 / 热搜词 / 历史记录 / 语音搜索
- 全局 header/footer 与语言切换器本体（属 `home-layout` 单元，本单元只消费其语言状态）
- 功能导航卡、城市网格、热门景点、AI 悬浮入口（分属各自单元）
- 用户个性化推荐、地理定位
- 埋点与数据分析（后续变更单独提案）
- 搜索后端接口（关键词仅透传到 `/search` 路由 query）

## 2. 核心场景

### SC-01 页面加载渲染（正常路径）

- **WHEN** 用户访问首页 `/`
- **THEN** 渲染 Hero 区：背景主视觉、品牌标语、副标题、搜索框四要素齐全
- **AND** 背景图经 next/image 加载，带 blur 占位，加载完成后平滑过渡
- **AND** 搜索框为空状态，展示当前语言的 placeholder 文案
- **AND** 背景图 `alt` 文本随当前语言切换

### SC-02 语言切换联动（正常路径）

- **WHEN** 用户在全局 header 切换语言（zh ↔ en）
- **THEN** 标语与副标题更新为对应语言文案
- **AND** 搜索框 placeholder 同步切换
- **AND** 语言选择通过 Cookie `lang` 持久化（与 home-layout 的 LanguageSwitcher 契约一致），刷新后保持

### SC-03 搜索提交（正常路径）

- **WHEN** 用户输入关键词并按 Enter 或点击搜索按钮
- **THEN** 跳转至 `/search?q=<关键词>`
- **AND** 关键词提交前经过 trim 处理
- **AND** query 参数使用 encodeURIComponent 编码（中文、空格、特殊字符正确）

### SC-04 空输入拦截（异常路径）

- **WHEN** 用户输入为空或纯空白时按 Enter / 点击搜索
- **THEN** 不发起路由跳转
- **AND** 焦点保持在搜索框，无页面刷新

### SC-05 超长输入约束（异常路径）

- **WHEN** 用户输入长度超过 100 字符
- **THEN** 输入被 maxLength 限制在 100 字符
- **AND** 界面无溢出或布局错位

### SC-06 背景图加载失败降级（异常路径）

- **WHEN** 背景主视觉请求失败（网络错误 / 404）
- **THEN** 显示预定义的后备渐变背景（`gradient-fallback`：海子深水渐变 `from-teal-700 to-teal-800`，见 visual-design）
- **AND** 标语、副标题、搜索框正常渲染，页面不白屏

### SC-07 移动端布局（响应式路径）

- **WHEN** 视口宽度 < 640px
- **THEN** Hero 采用单列排版，字号/间距按 mobile-first 基准
- **AND** 背景图加载移动端尺寸资源（next/image sizes 配置生效）
- **WHEN** 视口宽度 ≥ 1024px
- **THEN** 加载高分辨率资源，采用更大的留白与字号
- **AND** 任意断点下四要素均无水平溢出

### SC-08 无障碍与键盘操作（正常路径）

- **WHEN** 用户通过 Tab 键导航
- **THEN** 搜索框可按 Tab 聚焦，Enter 触发提交
- **AND** 搜索框具备 aria-label（如 "Search WanderChina" / "搜索 WanderChina"），搜索按钮具备可访问名称

## 3. 数据结构

### 3.1 组件划分

| 组件 | 类型 | 职责 |
|---|---|---|
| `HeroSection` | 服务端组件 | 组装背景图、标语、副标题，注入文案与图片配置 |
| `HeroSearch` | 客户端组件（"use client"） | 搜索输入、校验、提交跳转交互 |
| 背景图 | next/image（fill 模式） | LCP 元素，priority + blurDataURL |

### 3.2 Props 定义（TypeScript）

```ts
// HeroSection 输入（来自 i18n 词典与内容配置，不在组件内硬编码）
interface HeroContent {
  slogan: string;               // 品牌标语，当前语言
  subtitle: string;             // 副标题，当前语言
  heroImage: HeroImage;         // 主视觉图配置
  searchPlaceholder: string;    // 搜索框占位文案，当前语言
}

interface HeroImage {
  src: string;                  // 图片 URL（域名必须在 next.config images.remotePatterns 白名单内）
  alt: string;                  // 无障碍替代文本，当前语言
  blurDataURL?: string;         // 低质量占位（base64），缺省时使用纯色占位
  priority?: boolean;           // 默认 true（首屏 LCP 元素）
}

interface HeroSearchProps {
  placeholder: string;          // 当前语言占位文案
  maxLength?: number;           // 默认 100
  onSubmit: (keyword: string) => void;  // 内部实现 router.push(`/search?q=${encodeURIComponent(keyword)}`)
}
```

### 3.3 约束

| 字段 | 类型 | 约束 |
|---|---|---|
| `slogan` / `subtitle` / `searchPlaceholder` | string | 非空；由 i18n 词典按语言提供（zh / en），组件不硬编码 |
| `heroImage.src` | string | 有效 URL；域名在 next/image 白名单内，否则构建期报错 |
| `heroImage.blurDataURL` | string（可选） | base64 低清占位；提供时实现 blur-up 过渡 |
| `heroImage.priority` | boolean | 默认 true（LCP 优化） |
| 搜索关键词 | string | trim 后非空才提交；长度 ≤ 100；提交时 encodeURIComponent 编码 |
| 响应式断点 | — | mobile-first：默认移动样式，`sm:`(640) / `lg:`(1024) 向上增强 |

## 4. 验收标准（ACCEPTANCE Checklist）

- [ ] 访问 `/` 时 Hero 四要素（背景图/标语/副标题/搜索框）完整渲染，无控制台报错
- [ ] 背景图使用 next/image 渲染，且配置了 `priority` 与占位过渡；域名通过 remotePatterns 白名单校验
- [ ] 切换 zh/en 后，标语、副标题、placeholder、图片 alt 全部同步更新，刷新后语言保持
- [ ] 输入关键词提交（Enter 与点击按钮）跳转 `/search?q=<encodeURIComponent 编码值>`；中文关键词编码正确
- [ ] 空/纯空白输入提交不跳转，焦点保持在搜索框
- [ ] 输入长度被限制在 100 字符，布局无溢出
- [ ] 模拟图片加载失败时显示后备渐变背景，文案与搜索框不受影响
- [ ] <640px 视口单列布局正确，≥1024px 高分辨率资源与桌面留白正确，任意断点无水平滚动
- [ ] 搜索框可通过 Tab 聚焦、Enter 提交，aria-label 与按钮可访问名称齐备
- [ ] `npm run build` 通过，无类型错误与 ESLint 告警
