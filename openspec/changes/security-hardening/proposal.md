# security-hardening

## 为什么做

WanderChina MVP 具备上线形态，但对照企业 MVP 安全基线存在三处 P0 缺口：无 CSRF 防护（HttpSession Cookie 鉴权可被跨站伪造请求攻击）、Session Cookie 无 httpOnly/sameSite/timeout 配置、图片上传仅信任客户端声明的 MIME/扩展名。同时无 CI 流水线，测试与覆盖率无人值守。

## 改什么

1. 新增 CSRF 防护过滤器：校验跨站写请求的 Origin/Referer 头
2. Session Cookie 加固：http-only + same-site=strict + 超时 30 分钟（secure 由部署环境注入）
3. 图片上传 Magic Bytes 校验（PNG/JPEG/WebP 文件头）
4. GitHub Actions CI：push/PR 自动跑后端 verify（含 JaCoCo 行覆盖 ≥80% 门禁）+ 前端测试（含 vitest 阈值门禁）+ 构建
5. 文档更新：MVP-ASSESSMENT.md 达标状态

## 影响范围

- server：新增 security 包（CsrfOriginFilter）、ImageUploadService、application.yml、pom.xml（jacoco check）
- web：vitest.config.ts（coverage thresholds）
- 根目录：.github/workflows/ci.yml
- 前端代码无需改动（同源 fetch 天然携带正确 Origin）
