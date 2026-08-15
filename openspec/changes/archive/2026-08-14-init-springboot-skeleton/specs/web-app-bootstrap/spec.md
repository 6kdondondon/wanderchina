## Purpose

提供可启动、可访问的 Web 应用基础能力，作为后续业务功能开发的服务端渲染宿主。

## ADDED Requirements

### Requirement: 应用可启动
应用 SHALL 可通过标准入口启动并对外提供服务，无需外部依赖即可运行。

#### Scenario: 应用正常启动
- **WHEN** 执行应用启动命令
- **THEN** 应用在配置端口监听 HTTP 请求，启动过程无错误

### Requirement: 健康检查可用
应用 SHALL 暴露健康检查端点，用于确认运行状态。

#### Scenario: 查询健康状态
- **WHEN** 客户端访问健康检查端点
- **THEN** 返回 200 且状态为 UP

### Requirement: 示例首页可渲染
应用 SHALL 在根路径渲染服务器端 HTML 页面。

#### Scenario: 访问首页
- **WHEN** 客户端访问根路径
- **THEN** 返回 200 且响应体包含页面标题内容

#### Scenario: 访问未知路径
- **WHEN** 客户端访问未定义的路径
- **THEN** 返回 404
