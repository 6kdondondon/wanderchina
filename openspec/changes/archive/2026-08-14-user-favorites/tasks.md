# 任务清单:user-favorites

> 每项任务遵循 TDD:标注 RED 的任务必须先看到测试失败,再进入对应 GREEN 任务。验收标准即任务完成判据。

## 1. 数据层与依赖

- [x] 1.1 `pom.xml` 新增 `spring-boot-starter-data-jpa`、`mysql-connector-j`、`spring-security-crypto`(仅密码哈希)、`com.h2database:h2`(test scope)。验收:`mvn -q compile` 通过
- [x] 1.2 定义 `User` 与 `Favorite` 实体 + JPA Repository(users.email 唯一;favorites 联合唯一约束)。验收:编译通过
- [x] 1.3 `application.yml` 主 profile 配 MySQL 数据源(凭据 `${DB_USERNAME}`/`${DB_PASSWORD}`)、JPA `ddl-auto=update`;新增 `application-test.yml` 配 H2 `MODE=MySQL` + `create-drop`。验收:配置可解析

## 2. 认证(TDD)

- [x] 2.1 RED:写 `AuthApiTest`(MockMvc + H2)——注册成功 201 无密码字段;邮箱重复 409 `EMAIL_TAKEN`;非法输入 400;登录成功 Set-Cookie;凭据错误 401 `INVALID_CREDENTIALS`;me 已登录 200/未登录 401;登出后 me 401。验收:测试失败
- [x] 2.2 GREEN:实现 `AuthService`(BCrypt 哈希、会话写入)+ `AuthController`(register/login/logout/me)+ 会话拦截器(保护 me 与 favorites)+ ErrorCode 扩展(`EMAIL_TAKEN`/`INVALID_CREDENTIALS`/`UNAUTHORIZED`)。验收:`mvn test` 全绿

## 3. 收藏(TDD)

- [x] 3.1 RED:写 `FavoritesApiTest`——收藏/取消城市与景点(幂等、404 未知 slug/景点)、未登录 401、列表返回分组元数据。验收:测试失败
- [x] 3.2 GREEN:实现 `FavoritesService`(ContentService 校验 + 增删查)+ `FavoritesController`。验收:`mvn test` 全绿

## 4. 前端认证与收藏交互

- [x] 4.1 i18n 词典扩展:登录/注册/登出/个人中心/收藏相关文案(双语)。验收:词典编译通过
- [x] 4.2 实现 `AuthProvider` + Header 用户区客户端化(未登录登录链接/已登录昵称+登出)。验收:build 通过
- [x] 4.3 实现 `/login` 与 `/register` 页(表单校验、错误提示、成功后跳转)。验收:build 通过
- [x] 4.4 RED:写 `FavoriteButton` 组件测试——未收藏空心点击转实心、已收藏点击转空心、401 跳转 `/login`。验收:测试失败
- [x] 4.5 GREEN:实现 `FavoriteButton` 并接入城市攻略页封面区与景点卡。验收:测试通过
- [x] 4.6 实现 `/me` 个人中心页(服务端读取会话 + 收藏列表渲染,复用结果卡样式;未登录重定向 `/login`)。验收:页面渲染正常

## 5. 治理与验证

- [x] 5.1 提供建库 SQL 并指导用户建库、设置 `DB_USERNAME`/`DB_PASSWORD` 环境变量。验收:后端以 MySQL 启动成功且自动建表
- [x] 5.2 `openspec validate --strict` 通过(含新 delta)。验收:0 失败
- [x] 5.3 全量验证:`mvn test`(H2)全绿 + `npm test` 全绿 + `npm run build` 通过 + MySQL 联调冒烟(注册→登录→收藏城市/景点→个人中心列表→登出→401)。验收:全部通过
