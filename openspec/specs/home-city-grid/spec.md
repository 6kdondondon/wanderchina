# home-city-grid Specification

## Purpose
提供 WanderChina 首页 8 个 MVP 城市快速入口网格，支撑双语城市名展示与城市攻略页跳转。
## Requirements
### Requirement: 8 城网格渲染
系统 SHALL 渲染 8 个 MVP 城市项（北京、上海、西安、成都、杭州、桂林、重庆、苏州），顺序固定。

#### Scenario: 渲染城市网格
- **WHEN** 用户访问首页
- **THEN** 渲染 8 个城市项，每项含代表图标与当前语言城市名

### Requirement: 城市跳转
系统 SHALL 支持点击城市项跳转对应城市攻略页。

#### Scenario: 点击城市项
- **WHEN** 用户点击某城市项
- **THEN** 同标签页跳转 `/guides/<city-slug>`（如北京 → `/guides/beijing`）

### Requirement: 双语城市名
城市名 SHALL 随语言切换即时更新。

#### Scenario: 切换语言
- **WHEN** 用户切换 zh/en
- **THEN** 8 项城市名即时切换，布局不错位（≤ 2 行截断）

### Requirement: 响应式网格
网格 SHALL 在移动端 4 列、桌面端 8 列展示。

#### Scenario: 断点适配
- **WHEN** 视口 < 640px
- **THEN** 4 列布局，项宽均分，无水平溢出
- **WHEN** 视口 ≥ 1024px
- **THEN** 8 列单行布局

### Requirement: 未知城市降级
系统 SHALL 在遇到未知 city-slug 时降级直跳而不阻断渲染。

#### Scenario: 配置错误
- **WHEN** 城市数据出现未知 slug
- **THEN** 该项降级为 `/guides/<slug>` 直跳，其余项正常渲染，控制台仅输出 warning

