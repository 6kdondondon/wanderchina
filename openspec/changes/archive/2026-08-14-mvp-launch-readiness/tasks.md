# 任务清单:mvp-launch-readiness

> 每项任务遵循 TDD:标注 RED 的任务必须先看到测试失败,再进入对应 GREEN 任务。验收标准即任务完成判据。
> 内容生产任务(第 1 组)由开发期检索真实资料撰写,不消耗运行时 AI 额度;分城市批次推进,每批落盘即生效。

## 1. 内容生产:每城 10 景点与帖子(分城市批次)

- [x] 1.1 检索确定 8 城 × 10 个热门景点清单(基于公开热度资料,含中英文名、分类、封面图、热度排序依据)。验收:清单落盘(文档或直接写入城市 JSON 骨架)
- [x] 1.2 产出北京 2 篇帖子样例(故宫 + 长城,含氛围感导语、生活现状正文、实用信息、来源列表),交用户确认文风。验收:用户确认或提出修改意见
- [x] 1.3 按确认文风完成北京其余 8 篇 + 扩充 beijing.json 至 10 景点。验收:10 篇文件落盘,字段齐全
- [x] 1.4 完成上海 10 篇 + 扩充 shanghai.json。验收:同 1.3
- [x] 1.5 完成西安 10 篇 + 扩充 xian.json。验收:同 1.3
- [x] 1.6 完成成都 10 篇 + 扩充 chengdu.json。验收:同 1.3
- [x] 1.7 完成杭州 10 篇 + 扩充 hangzhou.json。验收:同 1.3
- [x] 1.8 完成桂林 10 篇 + 扩充 guilin.json。验收:同 1.3
- [x] 1.9 完成重庆 10 篇 + 扩充 chongqing.json。验收:同 1.3
- [x] 1.10 完成苏州 10 篇 + 扩充 suzhou.json。验收:同 1.3
- [x] 1.11 全量内容核查:80 篇帖子来源链接可访问、事实信息与来源一致、双语字段非空。验收:核查清单通过

## 2. 后端:帖子模型与内容加载(TDD)

- [x] 2.1 RED:扩展 `ContentServiceTest`——断言每城恰 10 景点、帖子缺失/来源为空/双语字段缺失时启动 fail-fast 并指明文件。验收:测试失败
- [x] 2.2 GREEN:实现帖子 frontmatter + 分节解析(零依赖)、`AttractionPost` 模型、`ContentService` 加载帖子与 fail-fast 校验扩展。验收:`mvn test` 全绿
- [x] 2.3 GREEN:扩展 `CityContentApiTest`——详情接口景点数组为 10 且含 `post.lead` 双语导语。验收:测试全绿

## 3. 后端:帖子详情接口(TDD)

- [x] 3.1 RED:写 `AttractionPostApiTest`——`GET /api/cities/{slug}/attractions/{id}` 返回 200 与帖子全文(导语/正文段落数组/实用信息/来源);未知城市或景点 404 `CITY_NOT_FOUND`。验收:测试失败
- [x] 3.2 GREEN:实现 `CityContentController` 帖子详情端点 + Service 查询方法。验收:`mvn test` 全绿

## 4. 前端:独立景点帖页(TDD)

- [x] 4.1 RED:写帖页组件测试——渲染封面、双语正文分段、实用信息、来源链接、返回攻略页入口;无效路由降级提示。验收:测试失败
- [x] 4.2 GREEN:实现 `lib/data/city.ts` 新增 `fetchAttractionPost()` + `app/guides/[slug]/[attractionId]/page.tsx` 帖页(服务端组件,内联 Article JSON-LD)+ i18n 词典新增 posts 板块(双语)。验收:测试全绿
- [x] 4.3 GREEN:攻略页 `AttractionCard` 改链帖页路由。验收:`npm run build` 通过,攻略页景点卡可点入帖页

## 5. 攻略列表页(TDD)

- [x] 5.1 RED:写 `GuidesList`/`GuideCityCard` 组件测试——渲染 8 城卡(封面、双语城市名、简介、浏览量)、点击跳转 `/guides/<slug>`、zh/en 切换、断点类名(移动 2 列/桌面 4 列)、失败降级展示双语提示。验收:测试失败
- [x] 5.2 GREEN:实现 `fetchCityList()` + `GuidesList`/`GuideCityCard` 组件 + 重写 `guides/page.tsx` 为服务端组件(失败降级双语提示 + 重试)。验收:组件测试全绿
- [x] 5.3 i18n 词典新增 `guidesIndex` 板块(标题、错误提示、重试按钮,双语)。验收:词典编译通过

## 6. SEO 三件套(TDD)

- [x] 6.1 RED:写 `app/sitemap.ts` 的 `sitemap()` 函数单测——URL 集合含首页、`/guides`、8 城攻略页、80 个帖页、`/search`、`/ai`、`/community`,每项含 lastmod。验收:测试失败
- [x] 6.2 GREEN:实现 `app/sitemap.ts`(城市清单 + 景点 id 清单,后端不可达时降级为仅城市页)。验收:测试全绿,`GET /sitemap.xml` 返回 XML
- [x] 6.3 RED:写 JSON-LD 测试——城市页含 TouristDestination/TouristAttraction、帖页含 Article(双语标题)、首页含 WebSite。验收:测试失败
- [x] 6.4 GREEN:抽 `lib/seo.ts` 纯函数,城市页/帖页/首页注入 JSON-LD。验收:测试全绿
- [x] 6.5 GREEN:根 `layout.tsx` 增加 `alternates` hreflang、`<html lang>` 规范化(en/zh-CN)、根 metadata 双语 description;城市页与帖页 `generateMetadata` 补双语 title/description。验收:`npm run build` 通过,渲染输出含 `<link rel="alternate" hreflang>`
- [x] 6.6 手动验证:dev 起站,curl `/sitemap.xml` 与城市页/帖页 HTML 检查 ld+json、hreflang、description。验收:全部存在

## 7. AI 成本护栏(TDD)

- [x] 7.1 RED:更新 `AiChatApiTest`——断言 system prompt 中索引不含城市简介文本、仍含双语城市名与景点双语名;新增成本日志断言(日志含 token 估算、不含消息正文)。验收:测试失败
- [x] 7.2 GREEN:实现 `AiChatService.buildIndex()` 瘦身(仅双语名)+ token 字符启发式估算 + `AiChatController` 流式结束后 `log.info` 输出估算。验收:`mvn test` 全绿
- [x] 7.3 本地联调:问答一次,确认日志输出估算值且回答仍能命中站内城市/景点。验收:日志出现,跳转卡片正常

## 8. 上线就绪

- [ ] 8.1 部署文档:README 或 docs 补充环境变量说明(`DEEPSEEK_API_KEY`、`API_BASE_URL`)、启动顺序、内容文件修改指引、GitHub 上传步骤。验收:按文档可从零启动双端
- [ ] 8.2 `openspec validate --strict` 通过(含本变更 delta)。验收:0 失败
- [ ] 8.3 全量验证:`mvn test` 全绿 + `npm test` 全绿 + `npm run build` 通过 + 本地双端冒烟(首页→guides→攻略页→帖页→搜索→AI 问答)。验收:全部通过
- [ ] 8.4 提交代码并上传 GitHub(用户确认后执行)。验收:远端仓库可见完整工程
