# Spec: home-layout

> WanderChina 全局页面框架（header / footer / 双语切换）规格文档
>
> 技术栈：React + Next.js App Router · Tailwind CSS + shadcn/ui · mobile-first
>
> 视觉引用：`specs/visual-design.md`（Token、字体、间距）

## 1. 模块边界

### 包含

- **全局 Header**：左侧品牌 Logo（含站名 WanderChina），右侧语言切换器；背景 `surface`，底部细分隔线；sticky 置顶
- **语言切换器**：zh/en 切换控件（下拉或双按钮），写 Cookie `lang`；页面文案随状态即时更新
- **语言默认推断**：无 Cookie 时按浏览器 Accept-Language 推断（含 zh* 判定为 zh，否则 en），仍无则默认 `zh`
- **全局 Footer**：品牌标识、三大平台链接（社区/攻略/AI，同站路由）、版权行（双语）
- **内容容器**：children 插槽，水平留白移动 `px-4` / 桌面 `px-8`，最大宽度 `max-w-6xl` 居中
- **响应式**：mobile-first；移动端 Header 仅 Logo + 语言切换器

### 不包含

- 三大平台导航链接（移动端）——平台入口由首页 `home-feature-nav` 单元承接，Header 不放导航
- 用户登录/账户菜单、搜索框（Header 内）、通知铃铛
- 语言内容的翻译机制本身（消费 i18n 词典，不构建词典）
- 站外跳转链接管理（footer 仅同站链接）
- SEO 元数据管理（由页面级 metadata 处理，不在本单元）

## 2. 核心场景

### SC-01 页面骨架渲染（正常路径）

- **WHEN** 用户访问任意站内页面
- **THEN** 顶部渲染 sticky Header（Logo + 语言切换器），底部渲染 Footer（品牌 + 平台链接 + 版权）
- **AND** 页面内容（children）渲染在两者之间，宽度 `max-w-6xl` 居中
- **AND** Header 与 Footer 文案均为当前语言

### SC-02 语言切换（正常路径）

- **WHEN** 用户在语言切换器选择另一种语言
- **THEN** Cookie `lang` 写入新语言值（zh / en）
- **AND** 全站文案即时切换为新语言，无需整页刷新
- **AND** 刷新页面后语言保持

### SC-03 默认语言推断（正常路径）

- **WHEN** 用户首次访问且无 `lang` Cookie
- **THEN** 按浏览器 Accept-Language 推断：含 `zh*` 判定为 zh，否则 en
- **AND** 推断结果立即生效并写入 Cookie

### SC-04 移动端适配（响应式路径）

- **WHEN** 视口宽度 < 640px
- **THEN** Header 仅显示 Logo 与语言切换器，水平留白 `px-4`，无内容溢出
- **WHEN** 视口宽度 ≥ 1024px
- **THEN** 留白增至 `px-8`，Footer 多列布局

### SC-05 语言切换器不可用（异常路径）

- **WHEN** Cookie 写入失败（浏览器禁用 Cookie）
- **THEN** 页面仍正常渲染，语言默认值生效
- **AND** 切换器不报错、不白屏（本次会话内切换仍即时生效，仅无法持久化）

## 3. 数据结构

### 3.1 组件划分

| 组件 | 类型 | 职责 |
|---|---|---|
| `SiteHeader` | 客户端组件 | Logo、语言切换器、sticky 容器 |
| `LanguageSwitcher` | 客户端组件 | zh/en 切换控件，读写 Cookie `lang` |
| `SiteFooter` | 服务端组件 | 品牌、平台链接、版权（文案由 i18n 词典注入） |
| `PageContainer` | 服务端组件 | children 容器（max-w-6xl + 留白） |

### 3.2 Props 定义（TypeScript）

```ts
// 布局容器：Next.js App Router 根布局
interface RootLayoutProps {
  children: React.ReactNode;
  lang: Lang;                    // 当前语言，服务端按 Cookie/请求头解析
}

type Lang = "zh" | "en";

// 语言切换器：无外部 Props，内部读写 Cookie
// Cookie 契约：key="lang"，value="zh"|"en"，path=/，maxAge=365d

// Footer 数据（i18n 词典提供）
interface FooterContent {
  platformLinks: PlatformLink[]; // 三大平台链接（社区/攻略/AI）
  copyright: string;             // 当前语言版权文案
}

interface PlatformLink {
  label: string;                 // 当前语言
  href: "/community" | "/guides" | "/ai";
}
```

### 3.3 约束

| 字段/项 | 约束 |
|---|---|
| `lang` | 枚举 zh / en；解析顺序：Cookie → Accept-Language（含 zh* 即 zh）→ 默认 zh |
| Cookie | `lang`；path=/；maxAge 365 天；写入失败时静默降级（SC-05） |
| 视觉 Token | 引用 visual-design：Header 底 `text-secondary` 分隔线；背景 `surface`；字号 `text-sm` |
| Footer 链接 | 仅同站路由（/community、/guides、/ai），打开方式同标签页 |
| 布局宽度 | `max-w-6xl`(1152px) 居中；移动 `px-4` / 桌面 `px-8` |

## 4. 验收标准（ACCEPTANCE Checklist）

- [ ] 任意站内页面均渲染 sticky Header 与 Footer，内容居中于 max-w-6xl 容器
- [ ] Header 含 Logo 与语言切换器；移动端无溢出，桌面端留白正确
- [ ] 切换 zh/en 后全站文案即时更新；Cookie `lang` 正确写入；刷新后语言保持
- [ ] 首次访问无 Cookie 时按 Accept-Language 正确推断（zh* → zh，其余 → en）并写入 Cookie
- [ ] Cookie 被禁用时页面正常渲染、切换器可用且不报错
- [ ] Footer 展示品牌、三大平台链接（同站）、双语版权行
- [ ] 视觉 Token（surface 背景、分隔线、字体）与 visual-design 一致
- [ ] `npm run build` 通过，无类型错误与 ESLint 告警
