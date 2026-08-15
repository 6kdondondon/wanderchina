# city-content Specification

## Purpose
提供城市内容查询能力——热门城市、城市列表、城市详情与景点，以双语只读内容支撑首页热门城市卡与城市攻略页。
## Requirements
### Requirement: 热门城市查询

系统 SHALL 提供热门城市查询接口，按热度（`viewCount`）降序返回城市数组，契约与前端 `HotDestination` 类型一致。

#### Scenario: 正常查询

- **WHEN** 客户端请求 `GET /api/destinations/hot?limit=8`
- **THEN** 返回 200 与按 `viewCount` 降序排列的城市数组，数量不超过 8
- **AND** 每项包含 `id`、`slug`、`cityName`（含 `zh` 与 `en`）、`coverImage`、`viewCount` 五个字段

#### Scenario: limit 参数处理

- **WHEN** 请求未携带 `limit` 参数
- **THEN** 按默认值 8 返回
- **AND** 当 `limit` 大于内容总数时，返回全部城市而不报错
- **AND** 当 `limit` 为非法值（非正整数）时，按默认值 8 宽容处理

### Requirement: 城市列表

系统 SHALL 提供全部城市的列表接口，供城市网格与内容导航使用。

#### Scenario: 查询全部城市

- **WHEN** 客户端请求 `GET /api/cities`
- **THEN** 返回 200 与全部 8 个城市的数组
- **AND** 每项包含 `slug`、双语城市名、`coverImage`、双语一句话简介、`viewCount`

### Requirement: 城市详情与景点

系统 SHALL 提供单城市详情接口,返回城市元数据、该城市按推荐序排列的景点数组与攻略内容(`guide`)。

#### Scenario: 查询城市详情

- **WHEN** 客户端请求 `GET /api/cities/{slug}`(slug 为已收录城市)
- **THEN** 返回 200 与城市元数据(slug、双语名、封面、双语简介、viewCount)
- **AND** 附带该城市的景点数组,数量为 10 个
- **AND** 景点按推荐热度排列,每项包含 `id`、`name`(含 `zh` 与 `en`)、`category`、`description`(含 `zh` 与 `en`)、`image`
- **AND** 每项携带帖子导语 `post.lead`(含 `zh` 与 `en`),正文全文经帖子详情接口获取
- **AND** 附带 `guide` 攻略结构,含行程建议/交通/美食/实用信息四个双语板块(结构约束见 guide-content capability)

### Requirement: 未知城市错误处理

系统 SHALL 对未知 slug 的详情请求返回 404 与统一错误体，不暴露内部信息。

#### Scenario: 请求未收录城市

- **WHEN** 客户端请求 `GET /api/cities/{unknown-slug}`
- **THEN** 返回 404 与统一错误体 `{ code, message }`，且 `code` 为 `CITY_NOT_FOUND`
- **AND** 错误体中不包含堆栈或内部实现细节

### Requirement: 双语内容契约

系统 SHALL 保证全部城市内容接口的中文与英文字段同时存在且非空，前端按当前语言直接取用对应字段。

#### Scenario: 任意语言请求

- **WHEN** 客户端以任意语言上下文请求任一城市内容接口
- **THEN** 响应中的双语字段（`cityName.zh/en`、`name.zh/en`、`description.zh/en` 等）全部非空
- **AND** 前端无需额外请求即可完成 zh/en 两种语言的展示切换

### Requirement: 内容质量约束

系统 SHALL 对内容文件施加质量约束:每城景点数量、图片域名、双语完整性、帖子完整性与攻略板块完整性必须满足验收条件。

#### Scenario: 内容入库验收

- **WHEN** 城市内容文件提交入库
- **THEN** 每城景点数量为 10 个
- **AND** 每个景点的 `image` 为有效 HTTPS URL,且域名在 next/image `remotePatterns` 白名单内
- **AND** 城市与景点的 zh/en 字段均非空(启动时 fail-fast 校验兜底)
- **AND** 每个景点存在对应帖子文件,帖子来源列表非空且 zh/en 字段完整(启动时 fail-fast 校验兜底)
- **AND** 每城 `guide` 四板块的 zh/en 字段非空、行程含至少 1 个天数条目(启动时 fail-fast 校验兜底)

