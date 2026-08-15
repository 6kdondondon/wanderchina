# 任务清单:city-search

> 每项任务遵循 TDD:标注 RED 的任务必须先看到测试失败,再进入对应 GREEN 任务。验收标准即任务完成判据。

## 1. 后端搜索接口(TDD)

- [x] 1.1 RED:写 `ContentServiceTest` 搜索用例——城市命中(zh/en)、景点命中、攻略条目命中(四板块)、名称命中排在正文前、上限截断、空词返回空。验收:测试失败(无 search 方法)
- [x] 1.2 GREEN:`ContentService.search(q)` 实现(全量内存扫描、toLowerCase 子串匹配、两级排序、三组上限 8/20/20),新增 `SearchResult` 等 record。验收:`mvn test` 全绿
- [x] 1.3 RED:扩展 `CityContentApiTest` 搜索契约——`GET /api/search?q=duck` 返回三组结构;`q` 缺失/空白返回空组;景点结果含 citySlug;攻略条目含 section。验收:测试失败
- [x] 1.4 GREEN:`CityContentController` 新增 `/api/search` 端点(q 参数宽容处理)。验收:`mvn test` 全绿

## 2. 攻略页锚点

- [x] 2.1 `GuideSections` 四板块 section 增加锚点 id(`guide-itinerary`/`guide-transport`/`guide-food`/`guide-practical`);`AttractionCard` article 增加 `id="attraction-<attraction.id>"`。验收:攻略页 HTML 含全部锚点 id
- [x] 2.2 前端类型扩展:`types/city.ts`(或新 `types/search.ts`)定义 `SearchResponse` 三组结果类型。验收:类型编译通过

## 3. 前端搜索结果区(TDD)

- [x] 3.1 i18n 词典扩展:结果分组标题(城市/景点/攻略)、空结果提示、后端不可用提示(复用 guides 降级或新增)。验收:词典结构编译通过
- [x] 3.2 RED:写搜索结果区组件测试(Vitest)——三组结果卡渲染(城市/景点/攻略条目)、空态提示、锚点 href 正确(`/guides/<slug>#attraction-<id>`、`/guides/<slug>#guide-transport`)。验收:测试失败
- [x] 3.3 GREEN:实现结果区组件(城市卡/景点卡/攻略条目卡,复用视觉 Token)+ `lib/data/search.ts`(服务端 fetch `/api/search`,复用 city.ts 直连模式)。验收:测试通过
- [x] 3.4 搜索页 `/search` 接入:读取 `searchParams.q` → fetch → 渲染结果区;无 q 保留引导态;后端不可用显示降级提示。验收:页面完整渲染

## 4. 治理与验证

- [x] 4.1 `openspec validate --strict` 通过（含新 delta 与主 specs）。验收：0 失败
- [x] 4.2 全量验证：`mvn test` 全绿 + `npm test` 全绿 + `npm run build` 通过 + 双端联调冒烟（搜索三类结果、锚点跳转定位、空态、双语搜索、首页回归）。验收：全部通过
