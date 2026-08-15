# home-hot-destinations Specification

## Purpose
提供 WanderChina 首页城市级热门推荐卡片：基于可替换热度指标的数据展示、加载态与失败降级。
## Requirements
### Requirement: 热门卡片加载渲染
系统 SHALL 通过 `GET /api/destinations/hot?limit=8` 获取数据并按接口顺序渲染 6–8 张城市卡片。

#### Scenario: 正常加载
- **WHEN** 用户访问首页且接口正常
- **THEN** 渲染 6–8 张卡片，每张含封面图、城市名、rank 角标、浏览量
- **AND** 加载期间显示骨架屏，数据就绪后平滑替换，无布局抖动

### Requirement: 热度指标可替换
系统 SHALL 只依赖 `viewCount` 字段契约，排序由数据源保证。

#### Scenario: 更换热度指标
- **WHEN** 数据源更换热度算法而字段契约不变
- **THEN** 前端展示与顺序自动跟随新数据，无需改动
- **AND** 浏览量展示格式统一（如 12.3k / 1.2万）

### Requirement: 失败重试与空态降级
系统 SHALL 在接口失败时提供重试，空数据时隐藏区域。

#### Scenario: 接口失败
- **WHEN** 接口请求失败
- **THEN** 显示失败占位与双语「重试」按钮
- **AND** 重试仍失败则隐藏本区域，其余单元不受影响

#### Scenario: 空数据
- **WHEN** 接口返回空数组
- **THEN** 隐藏本区域，不显示空态文案

### Requirement: 封面图降级
系统 SHALL 在封面图加载失败时展示占位底色，卡片其余信息完整。

#### Scenario: 图片失败
- **WHEN** 某卡片封面图请求失败
- **THEN** 显示占位底色（浅滩水色）+ 城市名，城市名/rank/浏览量正常展示

### Requirement: 响应式布局
卡片区 SHALL 在移动端横向滑动、桌面端四列网格。

#### Scenario: 断点适配
- **WHEN** 视口 < 640px
- **THEN** 横向滑动容器，每次可见约 2 张卡片
- **WHEN** 视口 ≥ 1024px
- **THEN** 4 列等宽网格，无水平溢出

