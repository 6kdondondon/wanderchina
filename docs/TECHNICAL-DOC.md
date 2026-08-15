# WanderChina 技术文档

> 面向开发者的系统技术说明。整体架构 + 模块细节,配合 [PROJECT-FILES.md](PROJECT-FILES.md) 与 [MVP-ASSESSMENT.md](MVP-ASSESSMENT.md) 使用。

## 一、技术栈

| 层 | 技术 | 版本 |
|----|------|------|
| 前端 | Next.js(App Router)+ React + Tailwind CSS + TypeScript | Next 16.3 / React 19.2 |
| 后端 | Spring Boot + Java | 4.1 / 21 |
| 数据库 | MySQL(生产)/ H2(测试) | 8.x |
| AI | DeepSeek(OpenAI 兼容协议,SSE 流式) | deepseek-chat |
| 测试 | JUnit 5 + MockMvc + JaCoCo;Vitest + Testing Library;Playwright | — |
| 规格 | OpenSpec(19 个主 spec,单一事实来源) | CLI 1.8 |

## 二、系统架构

```
浏览器(zh/en 双语)
   │  Next.js rewrites 同源代理(无 CORS)
   ├──────────────► web:3000 (SSR 页面 + 客户端组件)
   │                    │ /api/* 代理
   │                    ▼
   │                server:8080 (纯 REST JSON)
   │                    ├─ content 内容服务(内存只读,启动 fail-fast 加载)
   │                    ├─ ai DeepSeek 客户端(SSE 流式 / 审核 / 翻译)
   │                    ├─ auth HttpSession 会话(BCrypt)
   │                    ├─ community JPA(帖子/评论,先审后发)
   │                    └─ favorite JPA(收藏)
   └──► MySQL:3306 (users / community_posts / community_comments / favorites)
         uploads/ (本地磁盘,UUID 文件名)
```

**关键设计决策**:
- 单体架构,纯 REST 后端;前端 dev 经 `next.config.ts` rewrites 代理 `/api/*`、`/uploads/*` 到 8080
- 城市内容(8 城 JSON + 80 篇双语 md)存 classpath,启动时 fail-fast 校验,只读内存服务
- 会话/限流均为内存实现(单机部署);路线图阶段 5 换 Redis
- 统一错误体 `{code, message}`,code 为预定义枚举,不泄漏堆栈

## 三、前端细节

### 页面路由

| 路由 | 页面 | 类型 |
|------|------|------|
| `/` | 首页(Hero + 功能导航 + 城市网格 + 热门城市) | SSR |
| `/guides` | 攻略列表(8 城卡片) | SSR |
| `/guides/{slug}` | 城市攻略页(景点网格 + 四大板块 + lightbox) | SSR |
| `/guides/{slug}/{attractionId}` | 景点帖页(双语全文 + 来源) | SSR |
| `/search?q=` | 搜索结果(城市/景点/攻略条目三组 + 锚点跳转) | SSR |
| `/ai` | AI 聊天全尺寸页 | Client |
| `/community` | 社区(发现区 80 帖 + 讨论区 UGC) | SSR |
| `/community/new`、`/community/{id}` | 发帖页、帖子详情 | Client |
| `/login`、`/register`、`/me` | 认证三页 | Client |
| `/sitemap.xml` | 站点地图(构建期采集,后端不可达降级) | SSR |

### 组件与状态

- `components/` 按域分层:hero / ai / community / guides / search / auth / layout / ui
- 全局状态仅两处:语言(`LanguageProvider`,Cookie `lang` 持久化)、登录态(`AuthProvider`,轮询 `/api/auth/me`)
- AI 聊天 `chat-panel.tsx`:手写 SSE 解析(逐行 data 块拼接)、AbortController 中止旧流、Markdown 规范化(LLM 输出缺空行时按块类型补空行)、回答命中站内城市/景点名时确定性匹配生成跳转卡片(最多 4 张)

### i18n 与 SEO

- 双语机制:Cookie `lang`(缺省按 Accept-Language 推断)→ 字典 `dictionaries.ts` + 后端返回 zh/en 双字段,切换零请求
- SEO 三件套:`/sitemap.xml`(静态页+8 城+80 帖)、JSON-LD(WebSite/TouristDestination/Article)、hreflang(`/layout.tsx` alternates)
- 图片合规:外链仅 `images.unsplash.com` 白名单(next/image remotePatterns 与后端校验一致)

## 四、后端细节

### API 端点全表(15 组)

| 方法 | 路径 | 鉴权 | 说明 |
|------|------|------|------|
| GET | `/actuator/health` | 公开 | 健康检查(仅暴露 health) |
| GET | `/api/cities` / `/api/cities/{slug}` | 公开 | 城市列表 / 详情(含 10 景点+guide) |
| GET | `/api/cities/{slug}/attractions/{id}` | 公开 | 景点帖子全文 |
| GET | `/api/destinations/hot?limit=8` | 公开 | 热门城市(limit 宽容处理) |
| GET | `/api/search?q=` | 公开 | 三级双语子串搜索 |
| GET | `/api/ai/context` | 公开 | 跳转卡片匹配清单(城市+景点双语名) |
| POST | `/api/ai/chat` | 公开(限流) | SSE 流式问答;400/429/503/504 |
| POST | `/api/ai/chat/clear` | 会话 | 清空对话历史 |
| POST | `/api/auth/register` / `login` / `logout` | 公开 | 注册(BCrypt)/登录(建会话)/登出 |
| GET | `/api/auth/me` | 会话 | 当前用户 |
| PUT/DELETE | `/api/favorites/cities/{slug}` | 登录 | 收藏/取消城市(幂等) |
| PUT/DELETE | `/api/favorites/attractions/{citySlug}/{attractionId}` | 登录 | 收藏/取消景点(幂等) |
| GET | `/api/favorites` | 登录 | 收藏列表(城市/景点分组) |
| GET/POST | `/api/community/posts` | 读公开/写登录 | 帖子列表(时间倒序,city/tag 筛选)/发帖(先审后发) |
| GET | `/api/community/posts/{id}` | 公开 | 帖子详情+评论(懒补译) |
| POST | `/api/community/posts/{id}/comments` | 登录 | 评论(先审后发+翻译) |
| POST | `/api/community/posts/{id}/report` | 登录 | 举报(立即隐藏) |
| POST | `/api/community/images` | 登录 | 插图上传(≤2MB,jpg/png/webp,10 张/时) |

### 数据模型(4 表)

| 表 | 关键字段 | 约束 |
|----|---------|------|
| `users` | nickname, email, password_hash, created_at | email 唯一;BCrypt 哈希 |
| `community_posts` | author_id, title(≤120), content(≤5000), translated_title/content, city_topic, tags(逗号包裹便于 LIKE 精确匹配), status(PUBLISHED/HIDDEN), reported, report_reason | 先审后发;举报即隐藏 |
| `community_comments` | post_id, author_id, content(≤1000), translated_content | 先审后发 |
| `favorites` | user_id, type(city/attraction), city_slug, attraction_id | 幂等 |

### 关键机制

**① AI 流式问答(SSE)**:`AiChatController` 同步校验/限流 → 成功路径手写 `SseEmitter`(60s 超时),异步线程逐块推送;`DeepSeekClient` 解析 SSE `data:` 行,`[DONE]` 截断;system prompt 注入 8 城「内容索引」(仅双语名,~400 token 开销)与防注入指令;会话历史存 HttpSession(上限 20 条);日志记录 token 估算(不含消息正文)。

**② 内容先审后发(两道防线)**:本地预检(零 AI 成本:敏感词库/URL 黑名单/长度)→ DeepSeek JSON 审核(`{"approved":bool,"reason":≤40字}`,解析失败视为拒绝);审核不可用 → 503 不发布。

**③ 自动翻译与懒补译**:发帖/评论通过审核后按字符启发式检测语言(CJK → 英译,否则中译),失败降级不阻断;存量无译文内容在详情访问时懒补译,失败进 10 分钟冷却(内存 Map)。

**④ 限流(内存实现)**:AI 问答按主体(游客 IP 每日 20 / 登录用户每日 100,自然日重置);社区发帖 3/时、评论 10/时、举报 10/时、图片 10/时(小时窗口)。

**⑤ fail-fast 内容加载**:启动扫描 `content/cities/*.json` + `posts/*.md`,校验每城恰 10 景点、双语字段非空、来源非空、图片域名白名单、guide 四板块完整,任一失败拒绝启动并指明文件。

### 异常与错误码

| code | HTTP | 场景 |
|------|------|------|
| BAD_REQUEST / CITY_NOT_FOUND / NOT_FOUND | 400/404/404 | 参数校验 / 未知城市 / 未知路由 |
| UNAUTHORIZED / INVALID_CREDENTIALS / EMAIL_TAKEN | 401/401/409 | 未登录 / 凭据错误 / 邮箱占用 |
| RATE_LIMITED / MODERATION_REJECTED | 429/422 | 限流 / 审核拒绝 |
| AI_UNAVAILABLE / AI_TIMEOUT / INTERNAL_ERROR | 503/504/500 | 供应商故障 / 超时 / 兜底 |

## 五、部署拓扑

- **dev**:`web npm run dev`(3000)+ `server mvn spring-boot:run`(8080)+ 本地 MySQL,rewrites 代理
- **prod(路线图阶段 2)**:阿里云 ECS 单机——Nginx 反代 → Next.js `npm start`(3000)+ `java -jar`(8080)+ 同机 MySQL;环境变量注入 `DEEPSEEK_API_KEY`/`DB_USERNAME`/`DB_PASSWORD`/`SITE_URL`;每日 mysqldump 备份
- 国内地域需 ICP 备案,海外用户为主建议香港/新加坡地域

## 六、测试体系

| 层 | 工具 | 规模 | 覆盖 |
|----|------|------|------|
| 后端 | JUnit 5 + MockMvc + Fake LLMClient + H2 | 105 用例 | 行 88.9%,分支 74.3% |
| 前端 | Vitest + Testing Library | 62 用例 | 全项目行 40.8%(页面待补) |
| E2E | Playwright | 1 spec | 仅首页 Hero |

覆盖率命令见 [MVP-ASSESSMENT.md](MVP-ASSESSMENT.md)。Windows 中文路径下后端需加 `-Djacoco.destFile=E:/maven-repo/jacoco.exec`。
