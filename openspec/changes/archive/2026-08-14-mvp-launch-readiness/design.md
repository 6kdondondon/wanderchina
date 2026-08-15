# Design: MVP 上线就绪(mvp-launch-readiness)

## Context

- 前端 `web/`(Next.js 16 App Router):`/guides` 现为「即将上线」占位页;城市详情页 `guides/[slug]/page.tsx` 已有服务端 fetch 模式(`lib/data/city.ts` 的 `fetchCityDetail`,经 `API_BASE_URL` 环境变量直连后端,React `cache` 去重)与基础 `generateMetadata`(仅 title);`layout.tsx` 已按 Cookie 推断语言并设置 `<html lang>`
- 后端 `server/`:`ContentService` 启动时 fail-fast 加载 `resources/content/cities/*.json`(每城 4~6 景点,含一句话描述);`AiChatService.buildIndex()` 构建 8 城索引文本注入 system prompt
- 约束:MVP 禁止新增外部依赖(帖子解析与渲染均复用现有能力);帖子内容由开发期检索真实资料撰写,不消耗运行时 AI 额度;遵守 TDD 流程

## Goals / Non-Goals

**Goals:**
- 内容升级:每城 10 个热门景点、每景点一篇双语深度帖(氛围感导语、当地生活现状正文、实用信息、真实来源),帖子为独立 Markdown 文件,易于后续修改
- 独立帖页 `/guides/<city-slug>/<attraction-id>` + 帖子详情接口,攻略页景点卡链入
- `/guides` 列表页落地,无占位死胡同
- 全站 sitemap.xml(含帖页)、JSON-LD(城市/景点/帖子)、hreflang、双语 metadata
- AI 运行时索引瘦身 + token 消耗日志(护栏同时降低响应延迟)
- **页面简洁不臃肿**:帖页与列表页只渲染核心内容(封面、标题、正文、实用信息、来源、返回入口),不堆砌推荐流、弹窗与冗余卡片;正文排版宽松留白,每屏信息量克制

**Non-Goals:**
- 不做 CMS/后台编辑界面(帖子以文件形式直接改,后续再评估)
- 不做帖页评论区、不做帖子收藏列表页展示(收藏按钮复用 FavoriteButton,景点类型)
- 不做 token 精确计量(供应商 usage 回传计账留待后续)
- 不做答案缓存、不做历史压缩
- 不做部署流水线/CI(上传 GitHub 与本地部署说明为文档任务)

## Decisions

### D1: guides 列表页采用服务端组件 + 直连后端 fetch,复用 `lib/data/city.ts` 模式

新增 `fetchCityList()`(React `cache` + `API_BASE_URL`,与 `fetchCityDetail` 同文件同模式),`guides/page.tsx` 改为服务端组件渲染 8 城卡网格,失败时降级渲染双语错误与重试提示(与攻略页 `GuideUnavailable` 同风格,复用或新增轻量组件)。

- 备选:客户端组件 + `/api/*` 同源代理(与 `HotDestinations` 一致)。不采用:列表页无需交互状态,服务端渲染对 SEO 更优,且既有 `lib/data/city.ts` 模式可直接复用。

### D2: sitemap 用 Next.js 原生 `app/sitemap.ts`,URL 来自前端静态城市清单 + 后端景点清单

`app/sitemap.ts` 基于 `lib/cities.ts` 的 8 城 slug 与每城 10 景点 id 清单拼出公开 URL(首页、/guides、8 城攻略页、80 个帖页、/search、/ai、/community)。景点 id 清单在构建期从后端 `/api/cities` 获取失败时降级为「仅城市页」集合,保证 sitemap 永不失败。

- 备选:完全静态写死 80 个帖页 URL。不采用:景点 id 是内容数据,写死会产生双份事实源,与「方便改动」目标冲突。

### D3: JSON-LD 以服务端组件内联 `<script type="application/ld+json">` 注入

城市页注入 `TouristDestination` + `TouristAttraction` 数组;帖页注入 `Article`(含双语标题与所属城市);首页注入 `WebSite`。双语名称同时进入 JSON-LD(`name` 用当前语言主名,`alternateName` 放另一语言)。抽 `lib/seo.ts` 提供纯函数构建,便于单测。

- 备选:`generateMetadata` 返回 `other` 字段注入。不采用:JSON-LD 数据量大且随页面数据动态,组件内联更直观。

### D4: hreflang 走 `metadata.alternates` 静态配置 + `<html lang>` 动态保留

根 `layout.tsx` 增加 `alternates` 静态声明(en/zh-CN 互指 `?lang=` 变体),`<html lang>` 保留按 Cookie 的推断并规范化为 `en`/`zh-CN`。

- 备选:语言路径化(`/en/...`)。不采用:MVP 改动面过大,query 参数变体满足 hreflang 要求。

### D5: 帖子存储为独立 Markdown 文件,零依赖 frontmatter 解析

每篇帖子一个文件:`resources/content/cities/<city>/posts/<attraction-id>.md`,结构:

```markdown
---
id: beijing-01
city: beijing
nameZh: 故宫
nameEn: Forbidden City
category: heritage
image: https://images.unsplash.com/...
sources:
  - https://...
---

# 导语(lead)

<!-- lead:zh --> ...氛围感导语...
<!-- lead:en --> ...

## 正文(body)

<!-- body:zh --> 段落一 / 段落二 / ... 
<!-- body:en --> ...

## 实用信息(practical)

<!-- practical:zh --> 开放时间/交通/门票 ...
<!-- practical:en --> ...
```

后端 `content/` 包手写 ~60 行 frontmatter + 分节解析(零依赖,与项目「零依赖实现策略」一致);`ContentService` 启动时加载并 fail-fast 校验(帖子存在、字段双语非空、sources 非空)。修改帖子只需改文件重启,不动代码。

- 备选:帖子塞进 `cities/*.json`。不采用:长文 JSON 转义难维护,单文件 diff 不直观,与「方便改动」目标冲突。
- 备选:引入 commonmark 依赖解析 Markdown。不采用:前端已有 Markdown 渲染依赖(AI 对话用),后端只需提取分节文本,无需完整 Markdown 解析。

### D6: 帖子详情走独立接口,详情接口只带导语

`GET /api/cities/{slug}` 的 attractions[] 每项新增 `post.lead`(双语导语,供攻略页卡片与列表展示);新增 `GET /api/cities/{slug}/attractions/{id}` 返回帖子全文(双语导语、正文段落数组、实用信息、来源列表)。帖页服务端组件用新增的 `fetchAttractionPost()` 直连后端。

- 备选:详情接口直接携带全部帖子全文。不采用:10 景点 × 千字级双语正文会让城市页响应膨胀数倍,拖慢攻略页与首页热门卡链路。

### D6.5: 页面简洁原则(帖页/列表页)

帖页信息架构固定为:封面 → 标题与导语 → 正文(居中窄栏 max-w-3xl,宽松行距)→ 实用信息(卡片化分条)→ 来源链接(页脚小字)→ 返回城市页链接;不嵌入「猜你喜欢」、不弹订阅框、无浮动横幅。列表页卡片仅含封面、城市名、简介、浏览量四要素。帖子 Markdown 正文保持 3 段左右、每段 2~4 句,内容已在文件层面控制篇幅,前端不做二次截断。

### D7: 内容生产流程:检索真实资料 → 撰写 → 来源落盘 → fail-fast 兜底

80 篇帖子由开发期基于联网检索(景点热度榜、官方信息源)撰写,每篇附 1~3 条来源 URL 写入 frontmatter;事实性信息(开放时间/门票)以检索到的资料为准,不虚构。先产出北京 2 篇样例供用户确认文风,确认后分城市批次完成其余 78 篇。启动 fail-fast 校验是「有依据」的工程兜底(来源缺失即拒绝启动)。

- 备选:DeepSeek 批量生成帖子。不采用:真实性不可控、成本高、风格不可控,用户已确认由检索资料撰写。

### D8: AI 运行时索引保持最小双语名,不随内容扩充而增耗

`AiChatService.buildIndex()` 输出「城市双语名: 景点双语名列表」,删除简介与描述段。10 景点后索引约为「8 城 × 10 景点名」,token 量与 4~6 景点时代相当。token 估算用字符启发式(英文 4 字符 ≈ 1 token,CJK 1 字符 ≈ 1 token),`AiChatController` 流式结束后 `log.info` 输出输入/输出估算(不含消息正文)。

- 护栏保留理由:即使额度充足,索引瘦身仍降低每次问答延迟与供应商负载;日志提供成本可观测性。

## Risks / Trade-offs

- [80 篇双语帖内容生产量大,单次会话难以完成] → 分城市批次生产(每城 10 篇为一批),每批落盘即生效,可随时中断续接;任务清单按批拆解
- [帖子文风主观,「氛围感/优美」难以自动验收] → 以结构完整性(fail-fast:导语/正文 ≥3 段/实用信息/来源非空)作为客观验收底线,文风以首批样例人工确认对齐
- [景点图片依赖 Unsplash 等图床,存在版权与失效风险] → 沿袭现有 coverImage 域名的 remotePatterns 白名单约束;失效图有占位降级
- [事实性信息(开放时间/门票)会随时间变化] → 帖子文件独立可改 + 来源链接可回溯;内容修订即改文件,后续可加定期复核机制
- [索引瘦身可能降低推荐上下文质量(无简介,模型对景点了解仅剩名称)] → 景点名具代表性,跳转卡片匹配依赖名称不受影响;若联调发现质量下降,可折中恢复单语一句话简介
- [服务端 fetch 直连后端依赖 `API_BASE_URL` 环境变量,部署易漏配] → 上线文档明确该变量;默认值 localhost:8080 保证本地开箱即用

## Migration Plan

1. 内容先行:城市 JSON 景点数组扩充至 10 项(新增景点元数据),帖子 Markdown 逐批落盘;每批完成后 `mvn test` 校验 fail-fast 通过
2. 后端:帖子模型/解析/校验/详情接口(TDD),既有接口契约仅增量扩充字段,无破坏
3. 前端:帖页、列表页、SEO 改造(TDD),`npm run build` 全绿
4. 部署顺序:`mvn test` + `npm test` + `npm run build` 全绿 → 本地双端冒烟 → 上传 GitHub
5. 回滚:各提交独立可逆;若帖页体验不佳,可仅回退帖页路由提交而保留内容文件
