# community-feed Specification

## Purpose
为 WanderChina 的社区入口提供第一版落地页——以双语内容流聚合全站景点故事帖,引导用户进入攻略帖页,为后续 UGC 社区能力预留演进空间。
## Requirements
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

### Requirement: 帖页跳转

系统 SHALL 支持点击社区卡片进入对应景点帖页。

#### Scenario: 点击卡片

- **WHEN** 用户点击任一帖子卡片
- **THEN** 同标签页跳转 `/guides/<city-slug>/<attraction-id>`

### Requirement: 数据获取失败降级

系统 SHALL 在内容数据获取失败时展示双语错误提示与重试入口。

#### Scenario: 接口失败

- **WHEN** 内容数据获取失败
- **THEN** 页面展示双语错误提示与重试入口,不白屏

### Requirement: 响应式布局

聚合页 SHALL 在移动端两列、桌面端三列展示卡片,无水平溢出。

#### Scenario: 断点适配

- **WHEN** 视口 < 640px
- **THEN** 卡片两列网格布局,无水平溢出
- **WHEN** 视口 ≥ 1024px
- **THEN** 卡片三列网格布局

