## Purpose

提供 WanderChina 搜索结果页：读取搜索关键词、回显与再次搜索、以及首版占位结果区。

## ADDED Requirements

### Requirement: 关键词回显
系统 SHALL 在 `/search` 页读取 query 参数 `q` 并正确解码回显。

#### Scenario: 带关键词访问
- **WHEN** 用户带关键词跳转至 `/search?q=<encoded>`
- **THEN** 搜索框预填该关键词，标题展示「『关键词』的搜索结果」
- **AND** 结果区显示「搜索功能建设中」占位（当前语言）

#### Scenario: 中文关键词
- **WHEN** URL 中关键词为中文编码（如 `%E5%8C%97%E4%BA%AC`）
- **THEN** 页面正确解码展示「北京」，无乱码

### Requirement: 再次搜索
系统 SHALL 支持在搜索页修改关键词并更新 URL 而无整页刷新。

#### Scenario: 再次提交
- **WHEN** 用户修改关键词并提交
- **THEN** URL query 更新（router.replace），标题与回显同步
- **AND** 首版不发出任何数据请求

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
- **THEN** 搜索框全宽、单列布局，无水平溢出
- **WHEN** 视口 ≥ 1024px
- **THEN** 搜索框居中限宽，标题与占位居左对齐
