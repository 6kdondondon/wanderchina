# 设计文档:city-search

## Context

- 内容基础:M1 归档的 `ContentService` 内存持有 8 城(每城 5 景点 + 四板块 guide),全部 zh/en 双语结构化
- 前端搜索页 `/search?q=` 已实现关键词回显/再次搜索/空态(首版占位),Hero 搜索框已接通跳转
- 用户拍板:三级搜索(城市/景点/攻略条目)且攻略命中直达具体板块锚点;匹配用简单子串;景点结果锚点定位;排序与上限按默认
- 约束沿用:TDD、先规格后代码、YAGNI/DRY、规模小成本低、海外优先(双语均匹配)

## Goals / Non-Goals

**Goals:**

- `GET /api/search?q=` 纯内存双语子串搜索,分组返回三级结果
- 搜索页结果区真实渲染,三类结果卡跳转到攻略页具体位置(顶部/景点锚点/板块锚点)
- 契约测试覆盖搜索接口(范围、排序、上限、空词宽容)

**Non-Goals:**

- 搜索引擎(Elasticsearch 等)、拼音/模糊纠错、多词分词、相关性评分
- 搜索历史、联想词、热搜榜、筛选器、分页
- AI 语义搜索(属 M3)

## Decisions

| 决策 | 选择 | 理由与备选 |
|---|---|---|
| 后端形态 | `ContentService` 内新增 `search(q)` 方法(全量内存扫描),Controller 新增 `GET /api/search` 端点 | 8 城 × 约 80 条可搜索文本,全量扫描毫秒级,零依赖。备选引入索引结构否决(YAGNI) |
| 结果分组 | 响应 `{ cities: [], attractions: [], guideEntries: [] }` 三数组 | 前端按组渲染无需判别 type;与 spec 契约一致 |
| 匹配规则 | `toLowerCase().contains(q)` 子串包含,zh/en 字段均参与 | 用户拍板;双语覆盖海外用户输入(拼音不在本期,属 Non-Goal) |
| 排序 | 名称/标签命中(true)排在仅正文命中(false)之前;类内保持内容文件顺序 | 简单两级排序满足"搜得到即找得到";全相关度打分属 Non-Goal |
| 上限 | cities 8 / attractions 20 / guideEntries 20 | 与首页热门卡数量一致,防长列表 |
| 攻略条目形态 | `guideEntries` 元素:`{ citySlug, cityName{zh,en}, section, label{zh,en}, detail{zh,en} }`;行程天条目 label=天标题、detail=提示;美食条目 label=名称、detail=推荐理由;交通/实用条目 label/detail 原样 | 统一元素结构降前端渲染成本;`section` 供锚点跳转(`#guide-itinerary` 等) |
| 锚点方案 | 攻略页:景点卡 `id="attraction-<id>"`;GuideSections 四板块 `id="guide-itinerary/transport/food/practical"`。搜索结果 Link 带 `#hash`,浏览器原生定位 | 零依赖锚点跳转;攻略页为服务端渲染,hash 由浏览器原生滚动定位,无需 scroll 脚本 |
| 前端结果区 | 搜索页服务端组件读取 `searchParams.q` → 服务端 fetch `/api/search`(直连 API_BASE_URL,复用 city.ts 模式)→ 渲染三组结果卡;无命中显示双语空态;后端不可用复用降级提示 | 与攻略页 fetch 架构一致;SEO 友好;备选客户端 fetch 否决(首屏加载体验差) |
| 结果卡视觉 | 城市卡沿用 DestinationCard 语言(封面+名称+浏览数);景点卡/攻略条目卡用简洁卡(名称+摘要+城市徽章),全部 Link 跳转 | 复用视觉 Token 与卡片语言,保持美观一致性 |
| 测试策略 | 后端:SearchService 单元测试(范围/双语/排序/上限/空词)+ API 契约测试;前端:结果区组件测试(三组渲染/空态/锚点 href)+ build | 沿用既有 TDD 分层;真实联调冒烟覆盖锚点定位 |

## Risks / Trade-offs

- [子串匹配可能命中噪音(如 "day" 命中所有 DayItem)] → 排序保证名称命中在前;上限截断;用户已接受简单匹配为 M2 首版,分词/相关性留待后续
- [锚点定位在客户端 hash 导航下若图片懒加载,目标位置可能偏移] → 景点卡与板块锚点位于 SSR 内容,首屏 HTML 即含目标元素,浏览器定位准确
- [搜索结果链接到攻略页后锚点滚动在 dev 已验证场景外] → 联调冒烟任务覆盖三类跳转

## Migration Plan

- 纯增量:新增 search 端点与前端结果区,不改既有 API 契约
- 回滚:删除 SearchService 方法与搜索页结果区,恢复占位文案
- 联调顺序:`mvn test` 全绿 → 启动 8080 → web dev → 搜索页三类结果冒烟 + 锚点跳转
