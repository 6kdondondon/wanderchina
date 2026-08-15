# guides-index Specification

## Purpose

提供 WanderChina 攻略列表页——以卡片网格展示全部已收录城市,支持双语展示与城市攻略页跳转,替换原「即将上线」占位页。

## ADDED Requirements

### Requirement: 攻略列表页渲染

系统 SHALL 在 `/guides` 路径渲染攻略列表页,以卡片网格展示全部 8 个已收录城市(封面图、双语城市名、双语一句话简介、浏览量)。

#### Scenario: 访问攻略列表页

- **WHEN** 用户访问 `/guides`
- **THEN** 渲染全部 8 个城市的卡片,顺序与城市列表接口返回一致
- **AND** 每张卡片包含封面图、当前语言城市名、当前语言一句话简介与浏览量
- **AND** 页面标题与功能入口卡「景点攻略」一致,支持 zh/en 双语

### Requirement: 城市卡跳转

系统 SHALL 支持点击城市卡同标签页跳转对应城市攻略页。

#### Scenario: 点击城市卡

- **WHEN** 用户点击任一城市卡
- **THEN** 同标签页跳转 `/guides/<slug>`(如北京 → `/guides/beijing`)

### Requirement: 数据获取失败降级

系统 SHALL 在城市列表数据获取失败时展示双语重试入口,不影响站内其余页面。

#### Scenario: 接口失败

- **WHEN** 城市列表数据获取失败
- **THEN** 页面展示双语错误提示与重试入口,不白屏

### Requirement: 响应式布局

列表页 SHALL 在移动端两列、桌面端四列展示城市卡,无水平溢出。

#### Scenario: 断点适配

- **WHEN** 视口 < 640px
- **THEN** 卡片两列网格布局,无水平溢出
- **WHEN** 视口 ≥ 1024px
- **THEN** 卡片四列网格布局
