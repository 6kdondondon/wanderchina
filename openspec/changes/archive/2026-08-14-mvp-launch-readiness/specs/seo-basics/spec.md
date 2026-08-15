# seo-basics Specification

## Purpose

为 WanderChina 提供搜索引擎可见性基础——sitemap、结构化数据与双语标注,使面向海外用户的站点可被搜索引擎收录并正确索引。

## ADDED Requirements

### Requirement: Sitemap 生成

系统 SHALL 在 `/sitemap.xml` 提供站点地图,列出全部公开静态页面 URL。

#### Scenario: 请求站点地图

- **WHEN** 爬虫或用户请求 `/sitemap.xml`
- **THEN** 返回 XML 内容,包含首页、攻略列表页、全部 8 个城市攻略页、全部景点帖页与搜索页、AI 页、社区页等公开页面的 URL
- **AND** 每项携带 `lastmod` 时间戳

### Requirement: 结构化数据

系统 SHALL 在城市攻略页注入 JSON-LD 结构化数据,描述城市与其景点,供搜索引擎富结果展示。

#### Scenario: 城市攻略页结构化数据

- **WHEN** 爬虫渲染任一城市攻略页
- **THEN** 页面内嵌 JSON-LD 脚本,标记该城市为目的地(TouristDestination),其景点为旅游景点(TouristAttraction)列表
- **AND** 结构化数据中的双语名称与页面展示一致

#### Scenario: 首页站点标识

- **WHEN** 爬虫渲染首页
- **THEN** 页面内嵌 JSON-LD 站点标识(WebSite),含站点名与双语描述

#### Scenario: 帖页文章结构化数据

- **WHEN** 爬虫渲染任一景点帖页
- **THEN** 页面内嵌 JSON-LD 文章标记(Article/BlogPosting),含帖子双语标题、所属城市与发布时间

### Requirement: 双语 hreflang 标注

系统 SHALL 为每个页面提供 `<html lang>` 属性与双语 `hreflang` 互指标注。

#### Scenario: 页面双语标注

- **WHEN** 任一页面以 zh 语言渲染
- **THEN** `<html lang="zh-CN">` 且 `<head>` 含指向对应 en 版本的 `hreflang="en"` 链接
- **WHEN** 任一页面以 en 语言渲染
- **THEN** `<html lang="en">` 且 `<head>` 含指向对应 zh 版本的 `hreflang="zh-CN"` 链接

### Requirement: 页面元数据完整性

系统 SHALL 为首页、城市攻略页与搜索页提供双语 title 与 description 元数据。

#### Scenario: 元数据随语言变化

- **WHEN** 用户以 en 访问城市攻略页
- **THEN** 页面 title 与 description 以英文呈现且含城市名
- **WHEN** 用户以 zh 访问同一页面
- **THEN** 页面 title 与 description 切换为中文
