# favorites Specification

## Purpose

提供 WanderChina 收藏能力：登录用户收藏与取消收藏城市、景点，查询自己的收藏列表；收藏对象携带展示与跳转所需元数据，未登录访问返回 401。

## Requirements

### Requirement: 收藏与取消收藏城市

系统 SHALL 提供按 slug 收藏/取消收藏城市的接口，仅登录用户可调用，重复收藏幂等。

#### Scenario: 收藏城市

- **WHEN** 登录用户请求 `PUT /api/favorites/cities/{slug}`（slug 为已收录城市）
- **THEN** 返回 201，该城市进入该用户收藏列表
- **AND** 重复收藏同一城市不报错（幂等）

#### Scenario: 取消收藏城市

- **WHEN** 登录用户请求 `DELETE /api/favorites/cities/{slug}`
- **THEN** 返回 204，该城市从收藏列表移除；未收藏时删除同样不报错

#### Scenario: 未登录访问

- **WHEN** 未登录客户端请求收藏接口
- **THEN** 返回 401 与统一错误体，code 为 `UNAUTHORIZED`

#### Scenario: 未知城市

- **WHEN** slug 不属于已收录城市
- **THEN** 返回 404 与统一错误体，code 为 `CITY_NOT_FOUND`

### Requirement: 收藏与取消收藏景点

系统 SHALL 提供按城市与景点 id 收藏/取消收藏景点的接口，仅登录用户可调用，重复收藏幂等。

#### Scenario: 收藏景点

- **WHEN** 登录用户请求 `PUT /api/favorites/attractions/{citySlug}/{attractionId}`（两者均有效）
- **THEN** 返回 201，该景点进入该用户收藏列表
- **AND** 重复收藏同一景点不报错（幂等）

#### Scenario: 取消收藏景点

- **WHEN** 登录用户请求 `DELETE /api/favorites/attractions/{citySlug}/{attractionId}`
- **THEN** 返回 204，该景点从收藏列表移除

#### Scenario: 未知景点

- **WHEN** 城市 slug 或景点 id 无效
- **THEN** 返回 404 与统一错误体

### Requirement: 收藏列表查询

系统 SHALL 提供 `GET /api/favorites` 返回当前用户的收藏列表，分组为城市与景点，并携带展示与跳转所需元数据。

#### Scenario: 查询收藏

- **WHEN** 登录用户请求收藏列表
- **THEN** 返回 200 与 `{ cities: [], attractions: [] }` 结构
- **AND** 城市项含 `slug`、双语名、`coverImage`；景点项含 `id`、双语名、`image`、所属城市 `citySlug` 与双语城市名

#### Scenario: 空收藏

- **WHEN** 用户无任何收藏
- **THEN** 返回 200 与两个空数组
