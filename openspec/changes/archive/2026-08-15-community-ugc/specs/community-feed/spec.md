# community-feed Specification (Delta)

## MODIFIED Requirements

### Requirement: 社区聚合页渲染

系统 SHALL 在 `/community` 路径渲染社区页,页面由「发现区」与「讨论区」组成:发现区以卡片流展示全部已收录景点的帖子(封面、所属城市、景点双语名与导语摘要);讨论区展示用户发布帖的入口、城市话题筛选与已发布帖子列表。

#### Scenario: 访问社区页

- **WHEN** 用户访问 `/community`
- **THEN** 页面顶部呈现「写游记」发帖入口与城市话题筛选,功能一目了然
- **AND** 页面含发现区(80 个景点帖卡片)与讨论区(用户帖子列表)
- **AND** 页面标题为当前语言的「旅游社区」,支持 zh/en 双语

#### Scenario: 发帖入口

- **WHEN** 未登录用户点击「写游记」入口
- **THEN** 跳转登录页;登录用户跳转发帖页
