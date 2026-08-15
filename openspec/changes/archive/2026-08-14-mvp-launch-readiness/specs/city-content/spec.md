# city-content Specification (Delta)

## MODIFIED Requirements

### Requirement: 城市详情与景点

系统 SHALL 提供单城市详情接口,返回城市元数据、该城市按推荐序排列的景点数组与攻略内容(`guide`)。

#### Scenario: 查询城市详情

- **WHEN** 客户端请求 `GET /api/cities/{slug}`(slug 为已收录城市)
- **THEN** 返回 200 与城市元数据(slug、双语名、封面、双语简介、viewCount)
- **AND** 附带该城市的景点数组,数量为 10 个
- **AND** 景点按推荐热度排列,每项包含 `id`、`name`(含 `zh` 与 `en`)、`category`、`description`(含 `zh` 与 `en`)、`image`
- **AND** 每项携带帖子导语 `post.lead`(含 `zh` 与 `en`),正文全文经帖子详情接口获取
- **AND** 附带 `guide` 攻略结构,含行程建议/交通/美食/实用信息四个双语板块(结构约束见 guide-content capability)

### Requirement: 内容质量约束

系统 SHALL 对内容文件施加质量约束:每城景点数量、图片域名、双语完整性、帖子完整性与攻略板块完整性必须满足验收条件。

#### Scenario: 内容入库验收

- **WHEN** 城市内容文件提交入库
- **THEN** 每城景点数量为 10 个
- **AND** 每个景点的 `image` 为有效 HTTPS URL,且域名在 next/image `remotePatterns` 白名单内
- **AND** 城市与景点的 zh/en 字段均非空(启动时 fail-fast 校验兜底)
- **AND** 每个景点存在对应帖子文件,帖子来源列表非空且 zh/en 字段完整(启动时 fail-fast 校验兜底)
- **AND** 每城 `guide` 四板块的 zh/en 字段非空、行程含至少 1 个天数条目(启动时 fail-fast 校验兜底)
