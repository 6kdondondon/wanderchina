# home-feature-nav Specification

## Purpose
提供 WanderChina 首页三大平台入口卡片（旅游社区、景点攻略、AI 助手），支撑同站路由跳转与双语展示。
## Requirements
### Requirement: 三卡渲染
系统 SHALL 在首页渲染三张平台入口卡，顺序固定为社区 → 攻略 → AI。

#### Scenario: 渲染入口卡
- **WHEN** 用户访问首页
- **THEN** 渲染三张卡片，每张含图标、标题、一句话描述，文案为当前语言

### Requirement: 卡片跳转
系统 SHALL 支持点击卡片同站跳转对应平台路由。

#### Scenario: 点击卡片
- **WHEN** 用户点击任一卡片
- **THEN** 同标签页跳转对应路由：社区 `/community`、攻略 `/guides`、AI `/ai`
- **AND** 跳转前无额外请求

### Requirement: 双语切换
卡片文案 SHALL 随语言切换即时更新且不错位。

#### Scenario: 切换语言
- **WHEN** 用户切换 zh/en
- **THEN** 三卡标题与描述即时更新
- **AND** 布局不错位（标题 ≤ 2 行截断）

### Requirement: 响应式布局
卡片区 SHALL 在移动端纵向堆叠、桌面端三列并排。

#### Scenario: 断点适配
- **WHEN** 视口 < 640px
- **THEN** 三卡纵向全宽堆叠
- **WHEN** 视口 ≥ 1024px
- **THEN** 三卡并排等宽，任意断点无水平溢出

### Requirement: 图标降级
系统 SHALL 在卡片图标加载失败时展示占位图标，不影响其余内容。

#### Scenario: 图标加载失败
- **WHEN** 某卡片图标组件加载失败
- **THEN** 显示默认占位图标，卡片其余内容正常，无报错

