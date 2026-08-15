# search Specification

## Purpose
提供 WanderChina 城市内容搜索能力：关键词查询接口、城市/景点/攻略条目三级搜索范围、双语子串匹配与结果分组排序，支撑搜索页结果展示与锚点跳转。
## Requirements
### Requirement: 搜索查询接口

系统 SHALL 提供 `GET /api/search?q=<keyword>` 只读搜索接口，返回 200 与分组结果对象。

#### Scenario: 正常查询

- **WHEN** 客户端请求 `GET /api/search?q=<keyword>`（非空白关键词）
- **THEN** 返回 200 与包含 `cities`、`attractions`、`guideEntries` 三个数组的结果对象

#### Scenario: 空关键词宽容处理

- **WHEN** 请求未携带 `q` 或 `q` 为空白
- **THEN** 返回 200 与三个空数组，不报错

### Requirement: 三级搜索范围与双语匹配

系统 SHALL 按三级范围搜索：城市（名称/简介）、景点（名称/描述/分类）、攻略条目（行程天/交通/美食/实用信息条目），中文与英文字段均参与匹配，匹配规则为不区分大小写的子串包含。

#### Scenario: 城市命中

- **WHEN** 关键词命中某城 `cityName` 或 `description` 的 zh 或 en 字段
- **THEN** 该城出现在 `cities` 结果中，携带 `slug`、双语名、`coverImage`、`viewCount`

#### Scenario: 景点命中

- **WHEN** 关键词命中某景点 `name`、`description` 或 `category` 的 zh 或 en 字段
- **THEN** 该景点出现在 `attractions` 结果中，携带 `id`、双语名、`category`、`image`、所属城市 `citySlug` 与双语城市名

#### Scenario: 攻略条目命中

- **WHEN** 关键词命中行程天（标题/提示）、交通条目、美食条目或实用信息条目的 zh 或 en 字段
- **THEN** 该条目出现在 `guideEntries` 结果中，携带所属城市 `citySlug`、板块标识 `section`（itinerary/transport/food/practical）、双语标签与摘要文本

### Requirement: 结果排序与上限

系统 SHALL 保证名称/标签命中的结果排在正文命中之前，并对每类结果数量设上限。

#### Scenario: 排序与截断

- **WHEN** 查询返回多类多个命中
- **THEN** 每类内名称/标签命中的条目先于仅正文命中的条目
- **AND** `cities` 不超过 8 条、`attractions` 不超过 20 条、`guideEntries` 不超过 20 条

