# security-hardening 技术方案

## 1. CSRF 防护（Origin/Referer 校验过滤器）

**选型**：不引入完整 Spring Security（对单模块 MVP 过重），采用轻量 `OncePerRequestFilter`：

- 放行：GET / HEAD / OPTIONS（无副作用）
- 带 `Origin` 头：必须精确匹配白名单（`app.allowed-origins`，逗号分隔，默认 localhost:3000/8080，生产注入公网域名）
- 带 `Referer` 头（无 Origin 时）：解析 host 必须匹配白名单 host
- 两者皆无：放行（非浏览器客户端如 curl；浏览器跨站请求必带 Origin，可被拦截）

拒绝时返回 403 + 统一错误体 `{code: FORBIDDEN}`。

**正确性依据**：现代浏览器跨站 POST 均携带 Origin 头；同源 fetch（本项目 rewrites 同源代理）Origin = 页面自身 origin，天然在白名单内，前端零改动。

## 2. Session Cookie 加固（application.yml）

```yaml
server.servlet.session:
  timeout: 30m
  cookie:
    http-only: true
    same-site: strict
    secure: ${SESSION_COOKIE_SECURE:false}   # 生产 HTTPS 注入 true
```

same-site=strict 与 Origin 校验双保险；secure 默认 false 保证 dev（http://localhost）可用。

## 3. 图片 Magic Bytes 校验（ImageUploadService）

读取文件前 12 字节，按扩展名/声明类型核对：

- PNG：`89 50 4E 47 0D 0A 1A 0A`
- JPEG：`FF D8 FF`
- WebP：`52 49 46 46`（RIFF）+ 偏移 8 处 `57 45 42 50`（WEBP）

校验失败返回 400 `BAD_REQUEST`。校验在扩展名/MIME 校验之后、落盘之前。

## 4. CI 与覆盖率门禁

- `.github/workflows/ci.yml`：push/PR 双 job（backend：`mvn verify`；frontend：`npm ci` + `npm test -- --coverage` + `npm run build`）
- 后端门禁：jacoco check goal 绑定 verify 阶段，BUNDLE 行覆盖 ≥0.80（当前 88.9%）
- 前端门禁：vitest `coverage.thresholds`——lines 40 / statements 38 / functions 38 / branches 30（当前实测 40.8/39.3/38.8/39.3，留余量，随测试补充逐步上调）
- Windows 本机中文路径问题：`jacoco.destFile` 属性可覆盖（`-Djacoco.destFile=E:/maven-repo/jacoco.exec`），CI Linux 用默认值
