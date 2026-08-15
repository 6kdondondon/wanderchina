# home-ai-entry Specification

## Purpose

提供 WanderChina 全站 AI 助手悬浮唤起入口：右下角固定按钮、聊天浮层与完整开合交互，为 AI 助手模块提供交互外壳。

## Requirements

### Requirement: 悬浮按钮渲染

系统 SHALL 在任意站内页面视口右下角渲染 AI 悬浮按钮。

#### Scenario: 渲染按钮

- **WHEN** 用户访问任意站内页面
- **THEN** 右下角渲染悬浮按钮（金山金底 + 白图标 + aria-label）
- **AND** 按钮不遮挡页面关键内容

### Requirement: 唤起与关闭浮层

系统 SHALL 支持点击唤起聊天浮层，并支持三种关闭方式。

#### Scenario: 唤起浮层

- **WHEN** 用户点击悬浮按钮
- **THEN** 展开浮层：标题「AI 助手」+ 聊天面板（消息列表、输入框与发送按钮），平滑过渡
- **AND** 焦点移入浮层内首个可交互元素

#### Scenario: 关闭浮层

- **WHEN** 用户点击关闭按钮 / 点击浮层外遮罩 / 按 Esc
- **THEN** 浮层关闭，焦点回到悬浮按钮，页面其余内容可正常交互

### Requirement: 双语与移动端适配

按钮与浮层 SHALL 支持双语更新与移动端安全展示。

#### Scenario: 切换语言

- **WHEN** 用户切换 zh/en
- **THEN** 按钮 aria-label 与浮层文案即时切换，打开状态下同步更新

#### Scenario: 移动端展示

- **WHEN** 视口 < 640px
- **THEN** 按钮尺寸 ≥ 48×48px，浮层宽度 ≤ 视口宽减 32px，避开 iOS 底部安全区

### Requirement: 无障碍焦点管理

按钮 SHALL 可键盘操作，浮层打开时焦点受限。

#### Scenario: 键盘操作

- **WHEN** 用户使用 Tab 导航
- **THEN** 悬浮按钮可聚焦，Enter/Space 唤起
- **AND** 浮层打开后 Tab 焦点困于浮层内，Esc 可关闭

### Requirement: AI 聊天独立页

系统 SHALL 提供 `/ai` 全尺寸聊天页面，与浮层共用聊天组件。

#### Scenario: 访问聊天页

- **WHEN** 用户访问 `/ai` 页面
- **THEN** 渲染全尺寸聊天界面（消息列表 + 输入框 + 发送按钮），不再是「即将上线」占位
- **AND** 页面标题与悬浮浮层标题一致，支持 en/zh 双语

#### Scenario: 空对话引导

- **WHEN** 用户首次进入聊天（无历史消息）
- **THEN** 展示引导提示与示例提问（如询问城市推荐），点击示例提问直接发送
