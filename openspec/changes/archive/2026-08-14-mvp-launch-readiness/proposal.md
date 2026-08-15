# Proposal: MVP 上线就绪(mvp-launch-readiness)

## Why

WanderChina 面向海外游客,现有 8 城每城仅 4~6 个景点、每个景点只有一句话描述,内容深度不足以支撑行程决策;首页「景点攻略」入口跳转的 `/guides` 列表页是「即将上线」占位;站点完全没有 SEO 基础,搜索引擎无法收录。本变更将内容升级为「每城 10 个热门景点、每景点一篇有氛围感且基于真实资料的深度帖子」,补齐列表页与 SEO 缺口,并保持 AI 运行时成本可控,使产品达到可上线状态。

## What Changes

- **内容深度升级**:每城景点扩充至 10 个热门景点(8 城共 80 个);每个景点新增一篇双语深度帖子——导语体现当地生活现状与氛围感,正文优美、有依据,附真实来源列表;内容全部基于联网检索的真实资料撰写,禁止虚构
- **新增独立景点帖页**:路由 `/guides/<city-slug>/<attraction-id>`,展示封面、双语帖子正文、实用信息与来源链接,支持收藏与返回攻略页;攻略页景点卡点击进入帖页
- **内容治理**:每篇帖子为独立 Markdown 文件(元数据 + 双语正文),与代码分离,便于后续不断修改;后端启动 fail-fast 校验 10 景点与帖子完整性
- **新增 `/guides` 攻略列表页**:8 城卡片网格,替换「即将上线」占位
- **新增 SEO 基础能力**:sitemap.xml(含 80 个帖页)、JSON-LD 结构化数据(城市/景点/帖子)、双语 hreflang 标注与页面 metadata
- **AI 成本护栏**:运行时问答的内容索引由全量详情压缩为最小双语名索引(运行时不因内容扩充而增耗);服务端记录每次问答 token 消耗估算
- **上线就绪**:补充部署说明与环境变量文档,确保 `npm run build` 与 `mvn test` 全绿

## Capabilities

### New Capabilities

- `attraction-posts`: 景点深度帖子——每城 10 个热门景点、每景点一篇双语帖(氛围感导语、当地生活现状正文、实用信息、真实来源列表)、独立帖页、Markdown 内容治理
- `guides-index`: 攻略列表页——8 城卡片网格渲染、城市跳转、双语与响应式布局,替换 `/guides` 占位页
- `seo-basics`: SEO 基础——sitemap.xml(含帖页)、JSON-LD 结构化数据(城市/景点/帖子)、hreflang 双语标注与页面 metadata 完整性

### Modified Capabilities

- `city-content`: 城市详情接口的景点数量由 4~6 个变为 10 个;景点项携带帖子字段与来源;fail-fast 校验扩展(10 景点、帖子完整、来源非空)
- `ai-chat`: 站内内容对齐的内容索引由全量详情压缩为最小双语名索引(不随内容扩充而增耗);新增问答 token 消耗估算日志

## Impact

- 后端 `server/`:
  - 内容资源:`resources/content/cities/<city>/posts/<attraction-id>.md` 新增 80 篇帖子;各城 `cities/*.json` 景点数组扩充至 10 项
  - `content/` 包:新增帖子模型与 Markdown frontmatter 轻量解析(零依赖);`ContentService` 加载帖子并扩展 fail-fast 校验;`CityContentController` 新增帖子详情接口
  - `ai/AiChatService`:内容索引构建改为最小双语名索引;新增 token 估算日志
- 前端 `web/`:
  - 新增 `app/guides/[slug]/[attractionId]/page.tsx` 帖页;攻略页景点卡改链帖页
  - 新增 `app/guides/page.tsx` 列表页(替换占位)、`app/sitemap.ts`、JSON-LD 注入(首页/城市页/帖页)、`layout.tsx` hreflang 改造、i18n 词典新增 guidesIndex 与 posts 板块
- 无对外 API 破坏性变更(BREAKING 无):景点数量与字段为增量扩充,既有字段契约保留
