# Spec: visual-design

> WanderChina 品牌视觉方案（AI 定案初版，供各单元 Spec 引用；设计团队接管后可整体替换）
>
> 主题：中国山水意境 + 现代旅行美学；灵感取自川西（海子、雪山、日照金山、经幡），但以克制方式呈现——大面积中性，川西意象只藏在色值与命名里，不做民俗化装饰

## 1. 色彩系统（映射 Tailwind 调色板）

| Token | 值 | Tailwind 类 | 灵感 | 用途 |
|---|---|---|---|---|
| `brand-primary` | #0F766E | `teal-700` | 海子青（高原湖泊深水色） | 主品牌色：按钮、链接、强调 |
| `brand-primary-strong` | #115E59 | `teal-800` | 海子深处 | 主色 hover/按下态 |
| `brand-soft` | #CCFBF1 | `teal-100` | 浅滩水色 | 浅色底、标签底、占位底 |
| `brand-accent` | #F59E0B | `amber-500` | 金山金（日照金山） | CTA 强调色：搜索按钮、AI 悬浮钮 |
| `brand-accent-strong` | #D97706 | `amber-600` | 夕照加深 | CTA hover 态 |
| `surface` | #FFFFFF | `white` | 积雪 | 卡片/面板背景 |
| `background` | #F8FAFC | `slate-50` | 雪山白（雪线以上的冷白） | 页面底色 |
| `text-primary` | #0F172A | `slate-900` | 暮色蓝黑（高原夜空） | 主文字 |
| `text-secondary` | #475569 | `slate-600` | 远山灰 | 次级文字、描述 |
| `gradient-fallback` | #0F766E → #115E59 | `bg-gradient-to-br from-teal-700 to-teal-800` | 海子深水渐变 | Hero 背景图失败降级渐变 |

### 点缀色组（经幡五色，小面积使用，默认不启用）

| Token | 值 | Tailwind 类 | 用途 |
|---|---|---|---|
| `accent-sky` | #0284C7 | `sky-600` | 天蓝：个别标签、信息图标 |
| `accent-grass` | #059669 | `emerald-600` | 草绿：个别标签、成功态点缀 |
| `accent-flag` | #DC2626 | `red-600` | 经幡红：仅警示/删除类场景 |
| `accent-gold` | #F59E0B | `amber-500` | 金：与 brand-accent 同源 |
| `accent-snow` | #FFFFFF | `white` | 雪白：分隔与留白 |

## 2. 字体

| 用途 | 字体 | 加载方式 |
|---|---|---|
| 拉丁字符（含英文文案） | Inter | `next/font/google` |
| 中文文案 | Noto Sans SC | `next/font/google` |
| 展示标题（Hero 标语） | Inter 700（加粗）| 同上，字号见各单元 |

字号基准（mobile-first，`lg:` 向上增强）：正文 `text-base`(16px)，区域标题移动 `text-2xl` / 桌面 `text-3xl`，Hero 标语移动 `text-4xl` / 桌面 `text-6xl`。

## 3. 基础约定

- **圆角**：卡片 `rounded-2xl`(16px)，按钮 `rounded-full`（胶囊，品牌感）或 `rounded-lg`（表单类）
- **阴影**：卡片默认 `shadow-sm`，hover `shadow-md` + `translate-y-[-2px]` 过渡（`transition-all duration-200`）
- **间距**：页面水平留白移动 `px-4`(16px) / 桌面 `px-8`；区域垂直留白 `py-12`(48px)
- **图标**：统一 lucide-react（与 shadcn/ui 同源），线性风格，主色 `text-primary` 语义着色；点缀色组仅在少数标签/角标场景启用（默认不用）

## 4. 图片素材方案（开放图库，Unsplash License 商用免费）

| 用途 | 搜索关键词 | 说明 |
|---|---|---|
| Hero 背景主视觉 | "guilin karst mountains" / "zhangjiajie china" / "great wall china" | 山水/地标首图，`≥1920×1080`，导出多尺寸 |
| 城市卡片封面 | "<city> landmarks"（如 "beijing forbidden city"） | 每城 1 张，`≥800×600` |
| 占位图 | 纯 `brand-soft` 底 + 城市名文字 | 无图时的降级方案，不依赖网络 |

所有图片入库前统一压缩（WebP/AVIF），按 next/image `sizes` 生成移动/桌面双尺寸变体；域名加入 `images.remotePatterns`（`images.unsplash.com` 或自有 CDN）。

## 5. 双语文案规范

- 语言值：`zh` / `en`；Cookie `lang` 持久化（见 home-layout）
- 文案统一进 i18n 词典，组件内禁止硬编码
- 英文主品牌语：**Wander China, Wonder China**；中文：**漫游中国，惊叹中国**
- 英文副标题：**Real stories, in-depth city guides, and an AI travel companion — all in one place.**
- 中文副标题：**真实旅人的中国笔记 · 深度城市攻略 · 随时在线的 AI 旅行搭子**
