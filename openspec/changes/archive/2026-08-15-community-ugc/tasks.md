# 任务清单:community-ugc

> 每项任务遵循 TDD:标注 RED 的任务必须先看到测试失败,再进入对应 GREEN 任务。验收标准即任务完成判据。

## 1. 后端:实体与仓储(TDD)

- [x] 1.1 RED:写 `CommunityRepositoryTest`——Post 按 status 过滤、createdAt 倒序、city 筛选;Comment 按 post 查询正序。验收:测试失败
- [x] 1.2 GREEN:实现 `CommunityPost`/`Comment` 实体 + `CommunityPostRepository`/`CommentRepository`(H2 测试 profile)。验收:`mvn test` 全绿

## 2. 后端:审核服务(TDD)

- [x] 2.1 RED:写 `AiModerationServiceTest`(注入 Fake 审核客户端)——通过返回 true;拒绝返回原因;供应商异常抛 `AiUnavailableException`;JSON 解析失败视为拒绝。验收:测试失败
- [x] 2.2 GREEN:实现 `AiModerationService`(DeepSeek 非流式调用,temperature=0、max_tokens=64,JSON 输出解析)+ 本地预检(标题 1~120、正文 1~5000、URL 黑名单、敏感词表)。验收:测试全绿

## 3. 后端:社区 API(TDD)

- [x] 3.1 RED:写 `CommunityApiTest`——发帖 201/未登录 401/预检拦截 422 `MODERATION_REJECTED`/AI 拒绝 422/审核繁忙 503/限流 429;列表倒序与 city 筛选;详情含评论、HIDDEN 404;评论发布与被拒;举报隐藏。验收:测试失败
- [x] 3.2 GREEN:实现 `CommunityController`(发帖/列表/详情/评论/举报端点)+ `CommunityService`(同步审核流程、分页、举报置 HIDDEN)+ ErrorCode 扩展(`MODERATION_REJECTED`)+ 发帖/评论/举报内存限流。验收:`mvn test` 全绿

## 4. 前端:发帖页与详情页(TDD)

- [x] 4.1 RED:写组件测试——发帖表单(标题/话题/正文/发布,发布中与拒绝原因展示)、帖子详情(标题/作者/时间/Markdown 正文/评论列表/评论框,未登录提示)。验收:测试失败
- [x] 4.2 GREEN:实现 `app/community/new` 发帖页 + `app/community/[id]` 详情页(客户端组件,401 跳登录,Markdown 复用既有渲染)+ i18n 词典新增 `communityUgc` 板块(双语:发帖/审核中/被拒原因/繁忙提示/评论/举报等)。验收:测试全绿
- [x] 4.3 GREEN:社区页整合——顶部「写游记」入口(未登录跳登录)+ 8 城话题 chip 筛选 + 讨论区帖子列表 + 发现区压缩为横向滑动「编辑精选」(前 8 张)。验收:`npm run build` 通过,一屏内功能自明

## 5. 联调与治理

- [x] 5.1 联调冒烟:真实发帖(通过/拒绝/繁忙三路径)、评论、举报隐藏、列表筛选、AI 问答不受影响。验收:全部通过
- [x] 5.2 `openspec validate --strict` 通过(含本变更 delta)。验收:0 失败
- [x] 5.3 全量验证:`mvn test` 全绿 + `npm test` 全绿 + `npm run build` 通过。验收:全部通过
