# backend-bootstrap

## Purpose

为 WanderChina 提供后端工程骨架——纯 REST JSON 服务、内容文件加载与统一错误处理，支撑 Next.js 前端在本地完成前后端联调。

## ADDED Requirements

### Requirement: 应用启动与健康检查

系统 SHALL 提供可独立启动的 REST 后端服务，并暴露健康检查端点供联调与冒烟验证使用。

#### Scenario: 标准启动

- **WHEN** 以标准方式启动后端应用
- **THEN** 应用监听 8080 端口并对外提供服务
- **AND** `GET /actuator/health` 返回 200 且状态为 UP

### Requirement: 内容文件 fail-fast 加载

系统 SHALL 在启动阶段加载全部城市内容文件；任一文件缺失或格式非法时，应用必须启动失败并指明问题，禁止以残缺内容继续运行。

#### Scenario: 内容文件缺失或格式非法

- **WHEN** 任一内容 JSON 文件缺失或内容无法按 schema 解析
- **THEN** 应用启动失败（进程以非零码退出）
- **AND** 错误信息指明具体文件名与失败原因

#### Scenario: 内容文件全部合法

- **WHEN** 全部内容文件存在且符合 schema
- **THEN** 应用启动成功
- **AND** 全部内容就绪，可被查询接口返回

### Requirement: 统一错误响应

系统 SHALL 对一切失败响应使用统一错误体 `{ code, message }`，且不向客户端暴露堆栈或内部实现细节。`code` 取值限定为预定义枚举：`CITY_NOT_FOUND`、`BAD_REQUEST`、`INTERNAL_ERROR`、`NOT_FOUND`（未匹配路由）。

#### Scenario: 路由不存在

- **WHEN** 客户端请求未匹配任何已定义路由
- **THEN** 返回 404 与统一错误体，且 `code` 为 `NOT_FOUND`
- **AND** 错误体中不包含堆栈信息

#### Scenario: 服务端处理异常

- **WHEN** 服务端处理请求时发生未预期异常
- **THEN** 返回 5xx 与统一错误体，且 `code` 为 `INTERNAL_ERROR`
- **AND** 错误体仅含通用描述，不泄漏类名、SQL 或配置信息

### Requirement: 本地联调代理契约

系统 SHALL 以 `/api` 为统一前缀提供全部 JSON 接口，配合 Next.js dev 端 rewrites 代理完成同源联调，无需浏览器跨域配置。

#### Scenario: dev 代理访问

- **WHEN** Next.js dev 服务器将 `/api/*` 请求代理至后端
- **THEN** 代理路径下的所有接口均正常响应
- **AND** 浏览器侧不出现 CORS 报错

## 数据结构约束

| 项 | 约束 |
|---|---|
| 端口 | 8080（application.yml 配置化） |
| 成功响应 | 直接返回数据（数组或对象），不使用信封包装 |
| 失败响应 | 统一错误体 `{ code: string, message: string }`；code 枚举：`CITY_NOT_FOUND` / `BAD_REQUEST` / `INTERNAL_ERROR` / `NOT_FOUND`（未匹配路由） |
| API 前缀 | `/api` |
