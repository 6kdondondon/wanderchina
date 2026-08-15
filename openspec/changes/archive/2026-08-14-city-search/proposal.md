# city-search

## Why

搜索框(Hero 与搜索页)目前只能跳转到「建设中」占位页,而 M1 城市内容与 M2a 攻略内容(行程/交通/美食/实用信息)已全部结构化落库——用户搜得到是旅行站点的核心价值,现在数据已就绪,搜索闭环是 M2 模块的既定目标。

## What Changes

- 新增 `GET /api/search?q=` 只读搜索接口:纯内存双语子串匹配(不区分大小写),扫描 8 城内容
- 搜索范围三级,结果分组返回:
  - 城市(名称/简介命中)
  - 景点(名称/描述/分类命中,携带所属城市)
  - 攻略条目(行程天/交通条目/美食条目/实用信息条目命中,携带板块标识)
- 排序:名称/标签命中优先于正文命中;每类上限:城市 8、景点 20、攻略条目 20
- 空关键词:接口宽容返回空结果(前端已拦截空提交)
- 前端 `/search?q=` 结果区由「建设中」占位升级为真实结果:城市卡(跳攻略页)、景点卡(跳攻略页 `#attraction-<id>` 锚点)、攻略条目卡(跳攻略页对应板块锚点 `#guide-<section>`)
- 攻略页增加锚点:景点卡 `id="attraction-<id>"`,四板块 `id="guide-itinerary"` / `#guide-transport` / `#guide-food` / `#guide-practical`

## Capabilities

### New Capabilities

- `search`: 城市内容搜索能力——关键词查询接口、三级搜索范围、双语子串匹配、结果分组排序与上限契约

### Modified Capabilities

- `home-search`: 搜索结果区由首版占位变为真实结果渲染(城市/景点/攻略条目三类结果卡与锚点跳转)

## Impact

- 后端:`SearchService`(内存扫描)、`CityContentController` 新增 `/api/search` 端点、`CityContentApiTest` 扩展搜索契约测试
- 前端:`web/src/app/search/page.tsx` 结果区重写、新增搜索结果卡组件、`web/src/lib/data/` 新增 search fetch、攻略页 `GuideSections`/`AttractionCard` 增加锚点 id、i18n 词典新增搜索相关文案(空结果/结果分组标题)
- 无新增依赖:纯内存匹配,不引入搜索引擎
- 无数据库、无第三方服务;本地联调成本为零
