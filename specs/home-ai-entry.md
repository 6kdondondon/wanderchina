# Spec: home-ai-entry

> WanderChina「AI 助手入口」——悬浮唤起按钮规格文档
>
> 技术栈：React + Next.js App Router · Tailwind CSS · lucide-react · mobile-first
>
> 视觉引用：`specs/visual-design.md`（按钮用 `brand-accent` 金山金，呼应日照金山意象）

## 1. 模块边界

### 包含

- **悬浮按钮**：固定于视口右下角（`fixed bottom-4 right-4` 移动端 / `bottom-6 right-6` 桌面端），全站页面可见
- **按钮样式**：圆形胶囊（圆角 + 图标 + 可选文字标签），金山金 `brand-accent` 底 + 白图标，带阴影与 hover 微缩放
- **唤起行为**：点击展开最小占位浮层（面板壳子）——展示「AI 助手」标题与「即将上线」双语提示
- **关闭行为**：面板关闭按钮、点击面板外遮罩、按 Esc 均可关闭
- **双语**：按钮 aria-label、浮层文案随语言切换
- **无障碍**：按钮可聚焦（Tab），Enter/Space 触发；浮层打开时焦点移入关闭按钮

### 不包含

- AI 对话面板本体与对话能力（流式输出、上下文、会话记录等属 AI 平台单元，未来接入时替换占位浮层）
- AI 会话接口调用、消息协议
- 多轮对话 UI、快捷提问、历史记录
- 埋点

## 2. 核心场景

### SC-01 按钮渲染（正常路径）

- **WHEN** 用户访问任意站内页面
- **THEN** 视口右下角渲染金山金悬浮按钮（图标 + aria-label）
- **AND** 按钮不遮挡页面关键内容（footer 上方，与内容保持间距）

### SC-02 唤起浮层（正常路径）

- **WHEN** 用户点击悬浮按钮
- **THEN** 展开浮层：标题「AI 助手」（当前语言）+「即将上线，敬请期待」提示
- **AND** 浮层从按钮方向平滑弹出（缩放/淡入过渡），焦点移入浮层关闭按钮

### SC-03 关闭浮层（正常路径）

- **WHEN** 用户点击关闭按钮 / 点击浮层外遮罩 / 按 Esc
- **THEN** 浮层关闭，焦点回到悬浮按钮
- **AND** 页面其余内容可正常交互

### SC-04 双语切换（正常路径）

- **WHEN** 用户切换语言
- **THEN** 按钮 aria-label 与浮层文案即时切换
- **AND** 浮层处于打开状态时文案同步更新，不重置滚动位置

### SC-05 移动端适配（响应式路径）

- **WHEN** 视口宽度 < 640px
- **THEN** 按钮尺寸不小于 48×48px（触屏可达性），浮层宽度 ≤ 视口宽度减 32px
- **AND** 按钮不与浏览器安全区（iOS bottom safe-area）冲突

### SC-06 键盘操作（无障碍路径）

- **WHEN** 用户使用 Tab 键导航
- **THEN** 悬浮按钮可聚焦，Enter/Space 唤起浮层
- **AND** 浮层打开后 Tab 焦点困在浮层内（关闭按钮），Esc 可关闭

## 3. 数据结构

### 3.1 组件划分

| 组件 | 类型 | 职责 |
|---|---|---|
| `AIAssistantEntry` | 客户端组件 | 悬浮按钮 + 浮层状态管理（开/关、焦点管理） |
| `AIPanelPlaceholder` | 客户端组件 | 占位浮层壳子（标题 + 即将上线提示），未来被真实对话面板替换 |

### 3.2 Props 定义（TypeScript）

```ts
// AIAssistantEntry：无外部 Props，文案来自 i18n 词典
interface AIAssistantEntryState {
  open: boolean;             // 浮层开合状态（组件内部 useState）
}

// 文案（i18n 词典）
// zh: buttonLabel「打开 AI 助手」；panelTitle「AI 助手」；panelHint「即将上线，敬请期待」；closeLabel「关闭」
// en: "Open AI assistant" / "AI Assistant" / "Coming soon" / "Close"
```

### 3.3 约束

| 字段/项 | 约束 |
|---|---|
| 定位 | `fixed`；移动 `bottom-4 right-4`，桌面 `bottom-6 right-6`；z-index 高于页面内容但低于全局弹层体系（如 40） |
| 尺寸 | 移动 ≥48×48px；桌面 56×56px；圆形 `rounded-full` |
| 按钮视觉 | `bg-brand-accent` + 白色图标（Sparkles 或 MessageCircle）；`shadow-md`；hover `scale-105` 过渡 |
| 浮层 | `bg-surface`、`rounded-2xl`、`shadow-lg`；宽度移动 ≤ 视口-32px，桌面 320px |
| 交互 | 打开：点击/Enter/Space；关闭：关闭钮/遮罩/Esc；焦点管理（开→关闭钮，关→按钮） |
| 文案 | 全部双语，禁止硬编码 |

## 4. 验收标准（ACCEPTANCE Checklist）

- [ ] 全站页面右下角渲染金山金悬浮按钮，不遮挡关键内容与 footer
- [ ] 点击按钮展开浮层（标题 + 即将上线提示，当前语言），过渡平滑
- [ ] 关闭按钮 / 遮罩点击 / Esc 三种方式均可关闭，焦点回到悬浮按钮
- [ ] 切换 zh/en 后按钮 aria-label 与浮层文案即时更新，打开状态下同步刷新
- [ ] <640px 按钮 ≥48×48px，浮层不超视口宽度，避开 iOS 底部安全区
- [ ] Tab 可聚焦按钮，Enter/Space 唤起；浮层内焦点受限，Esc 可关闭
- [ ] 按钮与浮层视觉符合 visual-design（金山金、圆角、阴影、hover 反馈）
- [ ] `npm run build` 通过，无类型错误与 ESLint 告警
