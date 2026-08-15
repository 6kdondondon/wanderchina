# user-favorites

## Why

WanderChina 已具备完整的浏览与搜索体验(M1 内容、M2a 攻略、M2b 搜索),但用户无法"留下来"——没有账号、无法收藏心仪的城市与景点,下次访问一切归零。M5 用户与个性化是 M4 社区(依赖认证)的前置,也是海外用户建立归属感的第一步。

## What Changes

- 后端首次引入数据库:接入本机 MySQL(`jdbc:mysql://localhost:3306/wanderchina`)+ Spring Data JPA(`ddl-auto=update` 起步),凭据经环境变量 `DB_USERNAME`/`DB_PASSWORD` 注入,不进代码
- 新增用户认证:`POST /api/auth/register`(昵称+邮箱+密码,密码 BCrypt 哈希)、`POST /api/auth/login`、`POST /api/auth/logout`、`GET /api/auth/me`(当前登录用户);会话用服务端 Cookie Session(内存会话存储起步)
- 新增收藏:`GET /api/favorites`(当前用户收藏列表)、`PUT /api/favorites/cities/{slug}` / `DELETE`(收藏/取消城市)、`PUT /api/favorites/attractions/{citySlug}/{attractionId}` / `DELETE`(收藏/取消景点);未登录访问返回 401
- 前端:Header 登录态(未登录「登录」入口/已登录昵称+登出)、`/login` 与 `/register` 页、`/me` 个人中心(收藏的城市与景点列表)、城市攻略页与景点卡新增收藏按钮
- 首版明确 Non-Goal:邮件验证、找回密码、头像上传、第三方 OAuth、行程收藏(留 M4)、JWT、密码修改

## Capabilities

### New Capabilities

- `user-auth`: 用户注册/登录/登出与当前用户查询,邮箱+密码 + BCrypt 哈希 + Cookie 会话,未认证接口 401 契约
- `favorites`: 收藏城市与景点——按当前用户增删查,收藏对象携带展示所需元数据(名称/封面/跳转信息)

## Impact

- 后端:新增 `spring-boot-starter-data-jpa` 与 `mysql-connector-j` 依赖;新增 User/Favorite 实体与 JPA Repository、AuthController/FavoritesController、会话与密码哈希配置;`application.yml` 增加 datasource 配置(凭据走环境变量)
- 前端:Header/登录/注册/个人中心/收藏按钮组件与页面、i18n 词典扩展、收藏数据层 fetch
- 测试:后端测试需数据库——契约测试接入 H2 兼容模式或 Testcontainers(design 定);前端 Vitest 组件测试
- 环境:需要本机 MySQL 运行中且已建 `wanderchina` 库(实现期提供建库 SQL)
