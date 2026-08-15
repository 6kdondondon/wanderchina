# security-hardening 任务清单

## 1. CSRF 过滤器（TDD）
- [x] RED：写 CsrfOriginFilterTest（跨站 Origin 403 / 同源放行 / GET 放行 / 无 Origin 放行）
- [x] GREEN：实现 CsrfOriginFilter + 注册 + ErrorCode.FORBIDDEN + 白名单配置

## 2. Session Cookie 加固
- [x] application.yml：http-only、same-site=strict、timeout=30m、secure 环境变量占位

## 3. 图片 Magic Bytes（TDD）
- [x] RED：CommunityApiTest 补 2 用例（文件头伪造 400 / 合法文件放行已存在）
- [x] GREEN：ImageUploadService 实现文件头校验

## 4. CI 与门禁
- [x] pom.xml：jacoco check goal（verify 阶段，行覆盖 ≥0.80）
- [x] vitest.config.ts：coverage.thresholds
- [x] .github/workflows/ci.yml：backend + frontend 双 job

## 5. 验证与文档
- [x] 后端 mvn verify 全绿（含覆盖率门禁）
- [x] 前端 npm test -- --coverage 全绿（含阈值）
- [x] 更新 MVP-ASSESSMENT.md 达标状态
