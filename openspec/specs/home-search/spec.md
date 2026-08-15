# home-search Specification

## Purpose

提供 WanderChina 搜索结果页：读取并解码搜索关键词、回显与再次搜索、首版占位结果区，为后续真实搜索能力预留契约边界。
## Requirements
### Requirement: 关键词回显

系统 SHALL 在 `/search` 页读取 query 参数 `q` 并正确解码回显，并渲染真实搜索结果。

#### Scenario: 带关键词访问

- **WHEN** 用户带关键词跳转至 `/search?q=<encoded>`
- **THEN** 搜索框预填该关键词，标题展示「『关键词』的搜索结果」
- **AND** 结果区渲染真实结果：城市卡、景点卡、攻略条目卡三组（数据来自 `/api/search`）
- **AND** 无命中时展示双语空结果提示

#### Scenario: 中文关键词

- **WHEN** URL 中关键词为中文编码（如 `%E5%8C%97%E4%BA%AC`）
- **THEN** 页面正确解码展示「北京」，无乱码

### Requirement: 再次搜索

系统 SHALL 支持在搜索页修改关键词并更新 URL，同时刷新搜索结果。

#### Scenario: 再次提交

- **WHEN** 用户修改关键词并提交
- **THEN** URL query 更新（router.replace），标题、回显与结果区同步更新

### Requirement: 无关键词与空提交
系统 SHALL 在无关键词时展示引导，空提交不更新 URL。

#### Scenario: 无关键词访问
- **WHEN** 用户直接访问 `/search`（无 `q`）
- **THEN** 展示引导文案「输入关键词开始搜索」，搜索框为空并聚焦

#### Scenario: 空提交
- **WHEN** 提交空/纯空白输入
- **THEN** 不更新 URL，焦点保持在搜索框

### Requirement: 响应式布局

搜索页 SHALL 按 mobile-first 适配布局。

#### Scenario: 断点适配

- **WHEN** 视口 < 640px
- **THEN** 搜索框全宽、结果单列布局，无水平溢出
- **WHEN** 视口 ≥ 1024px
- **THEN** 搜索框居中限宽，标题与结果居左对齐

### Requirement: 结果锚点跳转

系统 SHALL 支持搜索结果跳转至攻略页的具体位置：城市跳攻略页顶部、景点跳 `#attraction-<id>` 锚点、攻略条目跳对应板块锚点（`#guide-<section>`）。

#### Scenario: 点击结果跳转

- **WHEN** 用户点击景点或攻略条目结果
- **THEN** 跳转至所属城市攻略页并定位到对应锚点（景点卡或攻略板块）

