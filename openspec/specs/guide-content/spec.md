# guide-content Specification

## Purpose
为 WanderChina 城市攻略页提供深度攻略内容——行程建议、交通、美食与实用信息四大板块的双语只读内容，以及点击图片自动放大呈现的浏览交互，支撑海外用户规划行程。
## Requirements
### Requirement: 攻略板块内容结构

系统 SHALL 为每个城市提供 `guide` 攻略结构，包含行程建议（`itinerary`）、交通（`transport`）、美食（`food`）、实用信息（`practical`）四个板块，全部字段双语且非空。

#### Scenario: 城市详情含攻略板块

- **WHEN** 客户端请求任一已收录城市的详情接口
- **THEN** 响应中的 `guide` 对象包含 `itinerary`、`transport`、`food`、`practical` 四个板块
- **AND** 每个板块的标题与正文 zh/en 同时非空

### Requirement: 行程建议条目

系统 SHALL 提供按天组织的行程建议，每城至少包含 1 日与 3 日两套行程，每天含主题与景点引用。

#### Scenario: 查看行程建议

- **WHEN** 用户浏览城市攻略页的行程板块
- **THEN** 展示 1 日与 3 日两套行程条目
- **AND** 每天包含当天主题（标题）与至少 1 个景点引用（与景点数组中的景点名对应）
- **AND** 行程全部文本双语非空

### Requirement: 攻略页板块呈现

攻略页 SHALL 在景点网格下方按固定顺序渲染四大板块，板块标题与正文按当前语言显示。

#### Scenario: 板块顺序与双语切换

- **WHEN** 用户浏览城市攻略页
- **THEN** 四大板块按「行程 → 交通 → 美食 → 实用信息」顺序依次出现
- **AND** 切换语言后板块标题与正文同步切换为对应语言，且无需额外数据请求

### Requirement: 图片 lightbox 浏览

攻略页 SHALL 支持点击封面与景点图片打开 lightbox 自动呈现大图，包含关闭操作与加载失败降级。

#### Scenario: 点开图片自动呈现

- **WHEN** 用户点击攻略页封面或任一景点卡图片
- **THEN** lightbox 立即自动呈现该图片的大图，无需二次操作
- **AND** 提供关闭交互（点击遮罩或关闭按钮）
- **AND** 图片加载失败时展示双语占位提示，而非空白

