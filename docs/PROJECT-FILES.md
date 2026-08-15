# WanderChina 项目文件速查

> 一文看懂项目里每个文件/目录的职责。按目录自上而下排列。

## 根目录

| 文件/目录 | 作用 |
|-----------|------|
| `AGENTS.md` | AI 编码代理总纲:Harness/OpenSpec/Superpowers 三支柱工作流与红线 |
| `README.md` | 项目说明:理念、目录结构、启动/测试命令 |
| `.gitignore` | 忽略依赖、构建产物、.env 密钥、上传图片 |
| `package.json` | 根级 E2E 工程(仅 Playwright) |
| `.qoder/` | Harness 层:代理会话报告/反馈/规则/OpenSpec 技能沉淀 |
| `.superpowers/` | Superpowers 技能约定目录 |
| `openspec/` | 规格驱动中心:主规格 `specs/`(19 个)+ 变更提案 `changes/`(含归档) |
| `docs/` | 项目文档(见下) |
| `specs/` | 早期 M2 前端页面规格(hero/搜索/网格等 8 篇,已并入 openspec 对应规格,历史留档) |
| `web/` | 前端工程(Next.js 16) |
| `server/` | 后端工程(Spring Boot 4.1) |
| `tests/e2e/` | Playwright E2E 测试 |

## docs/

| 文件 | 作用 |
|------|------|
| `MVP-ASSESSMENT.md` | MVP 评估:测试规模、覆盖率实测、企业标准对照、改进路线图 |
| `ROUTE.md` | 路线规划:现状基线、6 阶段演进路线、企业级差距快照、部署方案 |
| `DEPLOYMENT.md` | 部署指南:环境变量、启动顺序、内容修改指引、常见问题 |
| `content/attraction-checklist.md` | 景点帖子内容生产检查清单(来源/双语/字数) |

## web/ —— 前端(Next.js 16 + Tailwind)

| 文件/目录 | 作用 |
|-----------|------|
| `package.json` | 依赖与脚本(dev/build/lint/test) |
| `next.config.ts` | dev 环境 /api、/uploads 代理到后端;图片域名白名单 |
| `vitest.config.ts` | 单测配置(v8 覆盖率,全项目口径) |
| `src/app/` | 页面路由:首页、guides(攻略/帖页)、search、ai、community、login/register/me、sitemap、全局 layout |
| `src/components/` | 可复用组件:hero(首屏)、ai(聊天面板)、community(UGC/feed)、guides(攻略板块)、search、auth(登录态/收藏按钮)、layout(页头页脚)、ui(基础组件) |
| `src/lib/` | 工具:seo(sitemap/JSON-LD)、i18n(字典/Cookie 语言)、cities(8 城配置)、data(接口请求)、utils |
| `src/types/` | TS 类型定义(city/community/search/destination) |

## server/ —— 后端(Spring Boot 4.1 + Java 21)

| 文件/目录 | 作用 |
|-----------|------|
| `pom.xml` | 依赖(web/jpa/mysql/h2/jacoco 覆盖率)与构建 |
| `src/main/resources/application.yml` | 配置:MySQL、JPA、健康检查、AI 参数、限流配额、上传目录 |
| `src/main/resources/content/` | 内容库:8 城 JSON + 80 篇双语帖子 md(启动 fail-fast 校验) |
| `src/main/java/.../content/` | 城市内容:加载校验、搜索、错误处理 |
| `src/main/java/.../ai/` | AI 问答:DeepSeek 流式客户端、会话历史、限流 |
| `src/main/java/.../auth/` | 认证:注册/登录(BCrypt)、HttpSession 会话 |
| `src/main/java/.../community/` | 社区:发帖/评论/举报、AI 审核、翻译、图片上传 |
| `src/main/java/.../favorite/` | 收藏:城市/景点幂等收藏与列表 |
| `src/main/java/.../user/` | 用户实体与仓库 |
| `src/test/java/` | 11 个测试类(105 用例,API 契约 + Fake LLM 客户端) |
| `uploads/` | 社区图片上传目录(运行时生成,git 忽略) |

## 关键技术约定

- 后端纯 REST,统一错误体 `{code, message}`;前端经 rewrites 同源代理,无 CORS
- AI 密钥经环境变量 `DEEPSEEK_API_KEY` 注入,严禁硬编码
- 覆盖率命令:后端 `mvn test`(Windows 中文路径加 `-Djacoco.destFile=E:/maven-repo/jacoco.exec`);前端 `npm test -- --coverage`
