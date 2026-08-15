# Design: 社区 UGC(community-ugc)

## Context

- 后端 Spring Boot 4.1 + JPA(MySQL,ddl-auto=update)+ 既有用户体系(HttpSession 登录,userId 属性)+ 既有 `DeepSeekClient`(JDK HttpClient 流式)与 `ChatRateLimiter`(内存限流)模式
- 前端 Next.js 16 App Router,已有客户端组件模式(FavoriteButton 的 401 跳登录)、Markdown 渲染依赖(AI 回答用)、i18n 双语词典
- 社区一期(community-feed)已归档:聚合页 80 帖卡片 + 失败降级
- 约束:审核失败即拒绝(探索已拍板);页面简洁不臃肿;AI 成本可控;TDD

## Goals / Non-Goals

**Goals:**
- 登录用户发帖/评论,先审后发(本地预检 → DeepSeek JSON 审核)
- 时间倒序列表 + 城市话题筛选;帖子详情 + 评论
- 举报即隐藏兜底;成本护栏(本地预检前置、短输出、长度上限)
- 社区页一屏内功能自明:写游记入口 + 话题筛选 + 发现区 + 讨论区

**Non-Goals:**
- 图片上传、点赞、关注、私信、编辑推荐、帖子编辑/删除、管理后台(举报复核暂以数据库标记,阶段 5 建后台)
- 待审队列(审核失败直接拒绝,内容不保存)

## Decisions

### D1: 审核架构 —— 两道闸

```
提交 → [本地预检] → [AI 审核(DeepSeek 非流式)] → 发布 / 拒绝
```

- 本地预检(零成本):标题 1~120 字符、正文 1~5000 字符、URL 黑名单(约 20 个垃圾域名)、敏感词表(约 40 词,含广告/违法词);命中即拒,不调用 AI
- AI 审核:`AiModerationService` 复用 DeepSeek 配置(独立非流式调用,temperature=0、max_tokens=64),prompt 要求输出 JSON `{"approved":bool,"reason":"≤40字"}`;解析失败视为拒绝
- 备选(仅本地预检):漏检风险高,用户已拍板 AI 审稿,否决

### D2: 数据模型(最小表)

- `CommunityPost`:id、author(ManyToOne User)、title、content(Markdown 原文)、cityTopic(slug,可空)、status(PUBLISHED/HIDDEN)、createdAt
- `Comment`:id、post(ManyToOne)、author、content、createdAt
- 举报:不建表,`CommunityPost` 加 `reported` 布尔 + `reportReason`(简短),举报置 HIDDEN+reported=true;复核是阶段 5 后台的事
- 列表查询:`status=PUBLISHED` 按 createdAt 倒序,分页 20 条/页;`city` 筛选等值匹配

### D3: 成本护栏(具体数值)

- 单次审核输入:正文截断 5000 字符 + 精简规则(~200 tokens 指令),输入约 ≤1500 tokens ≈ ¥0.0015;输出 64 tokens ≈ ¥0.0001;**单帖审核约 ¥0.002**
- 频率限制(内存版,复用 ChatRateLimiter 模式):发帖 3 篇/小时、评论 10 条/小时、举报 10 次/小时;审核调用本身受此天然限流
- 本地预检命中率预期 ≥60%(垃圾内容多为链接+关键词),有效减少 AI 调用

### D4: API 契约

| 端点 | 说明 |
|---|---|
| `POST /api/community/posts` | 发帖(登录;同步审核,响应即终态:201/422 拒绝原因/503 审核繁忙/429/401) |
| `GET /api/community/posts?city=&page=` | 已发布列表(公开,无需登录) |
| `GET /api/community/posts/{id}` | 详情 + 评论(公开;HIDDEN 404) |
| `POST /api/community/posts/{id}/comments` | 评论(登录,同步审核) |
| `POST /api/community/posts/{id}/report` | 举报(登录,置 HIDDEN) |

- 拒绝原因统一错误体:`422` + `{code:"MODERATION_REJECTED", message:"双语原因"}`(ErrorCode 扩展)
- 503:`AI_UNAVAILABLE`(复用既有 ErrorCode)

### D5: 页面简洁原则(一屏功能自明)

- 社区页结构:标题 → 写游记按钮(主视觉位,brand-accent)→ 话题筛选(横滑 8 城 chip)→ 讨论区(帖子列表)→ 发现区(80 帖卡片,折叠为「编辑精选」横向滑动区,只展示前 8 张)
- 发帖页:标题输入 + 话题选择(下拉/8 chip)+ 正文 textarea + 发布按钮,共 4 个元素,无杂项
- 帖子详情页:标题/作者/时间 → 正文(Markdown 渲染)→ 评论列表 → 评论框(登录态)/登录提示;无推荐流无弹窗
- 评论提交同样同步审核,按钮态:发布中/被拒原因/成功

## Risks / Trade-offs

- [AI 误杀正常帖] → 拒绝附具体原因可改重发;审核 prompt 明确「仅拒绝明确违规,存疑放行」
- [AI 漏放对抗内容] → 举报即隐藏兜底;阶段 5 补后台复核流
- [同步审核 2~5 秒延迟] → 前端按钮 loading 态 + 文案「正在审核…」;可接受(MVP 无队列)
- [帖子内容 XSS] → 前端 Markdown 渲染复用既有 sanitize 能力(AI 回答同款),后端不解析 HTML 仅存原文
- [MySQL 无迁移管理] → 沿用 ddl-auto=update(阶段 5 换 Flyway),新表仅增不改旧表

## Migration Plan

1. 后端 TDD:实体/仓储 → 审核服务(Fake LLMClient 注入)→ 控制器契约测试 → 全量回归
2. 前端 TDD:发帖页/详情页/社区页组件测试 → 页面接入 → build
3. 联调冒烟:发帖(通过/拒绝/繁忙三条路径)→ 评论 → 举报 → 列表筛选
4. 上线:与既有部署一致(阿里云 ECS 阶段 2),仅需确保 DEEPSEEK_API_KEY 存在
