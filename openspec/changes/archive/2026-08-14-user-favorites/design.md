# 设计文档:user-favorites

## Context

- 后端现状:Spring Boot 4.1 纯 REST、无数据库、内容 JSON 内存加载、统一错误体 `{code,message}` 与预定义 ErrorCode 枚举
- 前端现状:Next.js 16 App Router + i18n(zh/en,Cookie `lang`)+ 视觉 Token;Header 为服务端组件,无用户状态
- 用户拍板:本机 MySQL(Windows)、邮箱+密码(跳过邮件验证)、Cookie 会话、收藏城市+景点、昵称+邮箱+密码最小集
- 约束沿用:TDD、先规格后代码、YAGNI/DRY、规模小成本低、海外优先

## Goals / Non-Goals

**Goals:**

- MySQL + JPA 数据层(用户/收藏两张表),凭据环境变量注入
- 注册/登录/登出/当前用户 + 收藏增删查的完整 API 契约
- 前端登录态与收藏交互闭环(Header/登录注册页/个人中心/收藏按钮)

**Non-Goals:**

- 邮件验证、找回密码、头像、OAuth、JWT、密码修改、行程收藏(M4)
- 生产部署、CI、数据备份

## Decisions

| 决策 | 选择 | 理由与备选 |
|---|---|---|
| 数据库接入 | 本机 MySQL `jdbc:mysql://localhost:3306/wanderchina` + `spring-boot-starter-data-jpa` + `mysql-connector-j`;`ddl-auto=update` 起步 | 用户拍板;Flyway 属后续(规模优先)。备选 Flyway 起步否决(首版单表演进用 update 足够) |
| 凭据管理 | `spring.datasource.username/password` 读环境变量 `${DB_USERNAME}`/`${DB_PASSWORD}`,默认 root/空 | 不进代码、不进 git;本地运行提供 `.env` 或 IDE 环境变量 |
| 数据模型 | `users` 表:`id, nickname, email(唯一), password_hash, created_at`;`favorites` 表:`id, user_id, type(city\|attraction), city_slug, attraction_id(可空), created_at`;`user_id+type+city_slug+attraction_id` 唯一约束(幂等) | 一张 favorites 表 + type 判别,简单;唯一约束天然幂等。备选两张表否决(规模小,YAGNI) |
| 密码哈希 | 仅引 `spring-security-crypto` 的 BCryptPasswordEncoder,**不引**全套 Spring Security | 全套 Security 带来过滤器链/CSRF 配置负担;本项目只需哈希+会话,轻量方案够用。备选手写哈希否决(安全性) |
| 会话 | 标准 `HttpSession` 内存会话,登录写入 `session.userId`;`HandlerInterceptor` 保护 `/api/favorites/**` 与 `GET /api/auth/me`,未登录 401 `UNAUTHORIZED` | 单实例本地应用,内存会话最简单;Spring Session + Redis 属后续(生产化再议) |
| Cookie | 默认 JSESSIONID + `SameSite=Lax` + `HttpOnly`;dev 同源(rewrites 代理)无跨域问题 | 与前端 rewrites 架构一致 |
| 测试数据库 | 测试 profile 用 **H2(MODE=MySQL)** 内存库 + `ddl-auto=create-drop`;生产 profile 用 MySQL | Windows 本机无 Docker Desktop(Docker 在 Linux),Testcontainers 不可用;H2 MySQL 兼容模式覆盖 JPA 语义足够。备选 Testcontainers 否决(环境依赖) |
| 收藏校验 | 收藏城市/景点时校验 slug/attractionId 命中 ContentService,否则 404;收藏列表查询时回查 ContentService 补双语名/封面元数据(不冗余存内容) | 内容即代码,收藏表只存引用,元数据实时组装;备选冗余存名称否决(内容更新后不同步) |
| 错误码扩展 | ErrorCode 枚举新增 `EMAIL_TAKEN` / `INVALID_CREDENTIALS` / `UNAUTHORIZED` | 沿用既有统一错误体风格 |
| 前端认证态 | 客户端 `AuthProvider`(挂载时 `GET /api/auth/me` 获取用户,提供 login/logout 方法);Header 客户端化用户区(未登录→登录链接,已登录→昵称+登出) | Header 现为服务端组件,仅用户区客户端化,最小侵入 |
| 收藏按钮 | 客户端 `FavoriteButton` 组件(城市攻略页封面区 + 景点卡角标);点击调 PUT/DELETE,未登录(401)跳转 `/login`;心形实/空心态 | 复用视觉 Token;乐观更新+失败回滚 |
| 个人中心 | `/me` 服务端页面读取会话 → 直连后端 `GET /api/favorites` → 渲染收藏的城市卡与景点卡(复用 SearchResults 的卡样式) | 与搜索页/攻略页服务端渲染模式一致;未登录服务端重定向 `/login` |

## Risks / Trade-offs

- [ddl-auto=update 在 schema 演进时可能漏改] → 首版两张表一次性建模,后续变更(如行程收藏)由新变更显式迁移
- [H2 测试与 MySQL 生产差异(如方言/唯一约束行为)] → schema 简单,差异面小;契约测试断言业务行为而非 SQL 细节
- [内存会话重启即失效] → 本地开发可接受;生产化(Redis 会话)属后续提案
- [无邮件验证,任意邮箱可注册] → 用户已接受首版行为;M4/上线前补验证或改用户名方案
- [收藏按钮乐观更新在慢网下可能不一致] → 失败回滚 + 按钮态以服务端为准(重新拉取)

## Migration Plan

- 无存量数据;首次启动 `ddl-auto=update` 自动建表
- 建库 SQL 提供给用户:`CREATE DATABASE wanderchina CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
- 回滚:删除实体与端点,前端还原;数据库表手动 DROP 或保留
- 联调顺序:建库 → 设置环境变量 → `mvn test`(H2)全绿 → 启动 8080(MySQL)→ web dev → 注册/登录/收藏冒烟
