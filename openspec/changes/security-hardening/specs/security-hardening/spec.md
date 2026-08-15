# security-hardening Specification

## Purpose

为 WanderChina 补齐生产上线前的安全基线与工程质量门禁：CSRF 防护、Session Cookie 加固、图片上传内容校验、CI 与覆盖率门禁。

## Requirements

### Requirement: CSRF 跨站请求防护

系统 SHALL 对非安全方法（GET/HEAD/OPTIONS 之外）的请求校验来源：携带 Origin 头时必须匹配允许来源白名单；携带 Referer 头（无 Origin）时必须匹配白名单 host；均不携带时放行。

#### Scenario: 跨站伪造请求被拒绝

- **WHEN** 写请求携带的 Origin 不在白名单内
- **THEN** 返回 403 与统一错误体，code 为 `FORBIDDEN`

#### Scenario: 同源请求放行

- **WHEN** 写请求 Origin 在白名单内（如同源 localhost:3000）
- **THEN** 请求正常处理

#### Scenario: 只读方法不受影响

- **WHEN** GET/HEAD/OPTIONS 请求无论是否携带 Origin
- **THEN** 请求正常处理

### Requirement: Session Cookie 加固

系统 SHALL 为会话 Cookie 设置 httpOnly 与 sameSite=strict，并将会话超时设为 30 分钟；secure 属性由部署环境变量控制（生产 HTTPS 注入 true）。

#### Scenario: Cookie 属性

- **WHEN** 登录成功下发会话 Cookie
- **THEN** Set-Cookie 含 HttpOnly 与 SameSite=Strict 属性

### Requirement: 图片内容校验

系统 SHALL 在上传图片落盘前校验文件头（Magic Bytes）与声明的类型一致：PNG/JPEG/WebP 各自的特征字节必须匹配。

#### Scenario: 文件头与类型不符

- **WHEN** 上传文件扩展名与 MIME 声明合法但文件头字节不匹配任何受支持图片格式
- **THEN** 返回 400 与统一错误体，code 为 `BAD_REQUEST`，文件不落盘

#### Scenario: 合法图片放行

- **WHEN** 上传文件头与声明类型一致
- **THEN** 文件正常保存并返回站内 URL

### Requirement: CI 与覆盖率门禁

系统 SHALL 提供 CI 流水线：push/PR 触发后端测试与覆盖率门禁（行覆盖 ≥80%）、前端测试与覆盖率阈值、前端构建。

#### Scenario: CI 检查

- **WHEN** 代码推送或 PR 创建
- **THEN** 后端 mvn verify（含 JaCoCo 行覆盖 ≥80% 校验）与前端测试/阈值/构建全部通过才算成功
