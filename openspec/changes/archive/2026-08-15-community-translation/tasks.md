# 任务清单:community-translation

> 每项任务遵循 TDD:标注 RED 的任务必须先看到测试失败,再进入对应 GREEN 任务。

## 1. 后端:翻译服务(TDD)

- [x] 1.1 RED:写 `TranslationServiceTest`(注入 Fake LLMClient)——CJK 启发式检测(中文→译英、英文→译中);翻译调用返回译文;供应商异常返回 null 降级。验收:测试失败
- [x] 1.2 GREEN:实现 `TranslationService`(语言检测 + DeepSeek 翻译,复用 LLMClient 非流式,失败返回 null)+ `CommunityPost`/`Comment` 译文字段 + DTO 扩展。验收:测试全绿

## 2. 后端:发帖/评论翻译流程(TDD)

- [x] 2.1 RED:扩展 `CommunityApiTest`——发帖后详情含译文(zh→en 与 en→zh 各一例);评论含译文;翻译失败时发帖仍 201 且译文为空。验收:测试失败
- [x] 2.2 GREEN:实现 `CommunityService` 发帖/评论流程追加翻译步骤(失败降级)。验收:`mvn test` 全绿

## 3. 前端:双语展示与切换(TDD)

- [x] 3.1 RED:写组件测试——详情页有译文时按语言优先展示、可切换到原文;无译文时仅展示原文;评论按语言展示。验收:测试失败
- [x] 3.2 GREEN:实现 `PostDetailView` 双语优先展示 + 原文/译文切换按钮 + 评论双语展示;i18n 新增切换文案(双语)。验收:测试全绿
- [x] 3.3 验证:`npm run build` 通过。验收:无类型错误

## 4. 联调与治理

- [x] 4.1 联调冒烟:中文帖(译文 en)+ 英文帖(译文 zh)+ 评论译文 + 翻译降级。验收:全部通过
- [x] 4.2 `openspec validate --strict` 通过。验收:0 失败
- [x] 4.3 全量验证:`mvn test` + `npm test` + `npm run build` 全绿。验收:全部通过
