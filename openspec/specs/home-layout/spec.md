# home-layout Specification

## Purpose
提供 WanderChina 全站共用的页面框架：全局 Header/Footer、内容容器，以及 zh/en 双语切换与持久化能力。
## Requirements
### Requirement: 页面骨架渲染
系统 SHALL 在任意站内页面渲染 sticky Header（Logo + 语言切换器）、Footer（品牌 + 平台链接 + 版权）与居中的内容容器。

#### Scenario: 访问站内页面
- **WHEN** 用户访问任意站内页面
- **THEN** 顶部渲染 sticky Header，底部渲染 Footer，页面内容渲染于两者之间
- **AND** Header/Footer 文案均为当前语言

### Requirement: 语言切换与持久化
系统 SHALL 支持 zh/en 切换，并通过 Cookie `lang` 持久化选择。

#### Scenario: 切换语言
- **WHEN** 用户切换语言
- **THEN** Cookie `lang` 写入新语言值，全站文案即时切换
- **AND** 刷新后语言保持

#### Scenario: 首次访问默认语言
- **WHEN** 用户首次访问且无 `lang` Cookie
- **THEN** 按 Accept-Language 推断（含 zh* 判定 zh，否则 en），推断结果写入 Cookie

#### Scenario: Cookie 不可用
- **WHEN** 浏览器禁用 Cookie
- **THEN** 页面正常渲染且切换即时生效，仅无法持久化，不报错不白屏

### Requirement: 移动端适配
Header SHALL 在移动端仅展示 Logo 与语言切换器，无水平溢出。

#### Scenario: 移动端与桌面端
- **WHEN** 视口 < 640px
- **THEN** Header 仅含 Logo 与切换器，水平留白 16px
- **WHEN** 视口 ≥ 1024px
- **THEN** 留白增至 32px，Footer 多列布局

