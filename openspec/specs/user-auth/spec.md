# user-auth Specification

## Purpose

提供 WanderChina 用户认证能力：邮箱密码注册与登录、服务端 Cookie 会话、登出与当前用户查询，并以 401 契约保护需登录的接口，为收藏与后续社区模块提供身份基础。

## Requirements

### Requirement: 用户注册

系统 SHALL 提供 `POST /api/auth/register` 注册接口，接收昵称、邮箱、密码，密码以 BCrypt 哈希存储，响应不包含密码字段。

#### Scenario: 成功注册

- **WHEN** 客户端以合法昵称、未注册邮箱与长度不少于 8 位的密码请求注册
- **THEN** 返回 201 与用户信息（昵称、邮箱），响应体不含密码或哈希

#### Scenario: 邮箱重复

- **WHEN** 邮箱已被注册
- **THEN** 返回 409 与统一错误体 `{ code, message }`，code 为 `EMAIL_TAKEN`

#### Scenario: 输入校验

- **WHEN** 昵称为空、邮箱格式非法或密码长度不足 8 位
- **THEN** 返回 400 与统一错误体，code 为 `BAD_REQUEST`

### Requirement: 用户登录

系统 SHALL 提供 `POST /api/auth/login` 登录接口，校验凭据后建立服务端会话并通过 Set-Cookie 下发会话 Cookie。

#### Scenario: 登录成功

- **WHEN** 客户端以已注册邮箱与正确密码登录
- **THEN** 返回 200 与用户信息，响应携带 `Set-Cookie` 会话 Cookie

#### Scenario: 凭据错误

- **WHEN** 邮箱不存在或密码错误
- **THEN** 返回 401 与统一错误体，code 为 `INVALID_CREDENTIALS`，且不暴露是邮箱还是密码出错

### Requirement: 登出

系统 SHALL 提供 `POST /api/auth/logout` 登出接口，使当前会话失效。

#### Scenario: 登出

- **WHEN** 已登录用户请求登出
- **THEN** 返回 200，会话 Cookie 被清除，后续受保护请求返回 401

### Requirement: 当前用户查询

系统 SHALL 提供 `GET /api/auth/me` 接口返回当前登录用户信息。

#### Scenario: 已登录查询

- **WHEN** 携带有效会话 Cookie 请求
- **THEN** 返回 200 与用户信息（昵称、邮箱）

#### Scenario: 未登录查询

- **WHEN** 未携带会话或会话已失效
- **THEN** 返回 401 与统一错误体，code 为 `UNAUTHORIZED`
