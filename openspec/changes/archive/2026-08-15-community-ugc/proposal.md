# Proposal: 社区 UGC —— 发帖、评论与 AI 审稿(community-ugc)

## Why

「旅游社区」入口一期已落地为 80 篇官方帖聚合页,但用户对「社区」的预期是能发言、能讨论的场所。本变更将社区升级为真正的 UGC:登录用户可发布游记/提问、评论他人帖子,内容经 AI 自动审核(先审后发)保障安全与合规,让社区从静态内容目录变为游客彼此交流的讨论区,同时保持页面清爽、功能一目了然。

## What Changes

- **发帖**:登录用户发布帖子(标题 + Markdown 正文 + 城市话题标签),提交后经「本地预检 + AI 深度审核」,通过才发布,拒绝时返回具体原因供修改重发
- **评论**:登录用户对已发布帖子发表评论,同样经本地预检 + AI 审核
- **帖子列表**:按时间倒序展示已发布帖子,支持按城市话题筛选
- **帖子详情页**:正文 Markdown 渲染 + 评论区
- **举报兜底**:任何登录用户可举报,被举报帖子立即隐藏并标记待人工复核
- **社区页整合**:既有聚合页保留为「发现区」,顶部新增「写游记」入口与话题筛选,一屏内功能自明
- 明确边界:不含图片上传、点赞、关注、私信、编辑推荐(留待后续)

## Capabilities

### New Capabilities

- `community-ugc`: 社区用户生成内容——发帖(先审后发)、评论、话题筛选、帖子列表与详情、举报隐藏

### Modified Capabilities

- `community-feed`: 社区聚合页升级为「发现区 + 讨论区」组合:页面顶部提供发帖入口与话题筛选,聚合流保持帖页跳转与双语降级

## Impact

- 后端 `server/`:
  - 新增 `community` 包:Post/Comment 实体与仓储、`CommunityController`(发帖/列表/详情/评论/举报端点)、`AiModerationService`(DeepSeek 非流式审核调用)、本地预检(敏感词/URL 黑名单/长度)
  - 新增数据库表(posts/comments,ddl-auto=update 起步);测试沿用 H2
- 前端 `web/`:
  - 新增 `app/community/new` 发帖页、`app/community/[id]` 帖子详情页;`community/page.tsx` 整合发现区与讨论区;i18n 词典新增 communityUgc 板块(双语)
- 无对外 API 破坏性变更(BREAKING 无)
