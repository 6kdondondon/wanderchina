# 任务清单:community-backfill-translation

> 每项任务遵循 TDD:标注 RED 的任务必须先看到测试失败,再进入对应 GREEN 任务。

## 1. 后端:懒补译(TDD)

- [x] 1.1 RED:扩展 `CommunityApiTest`——无译文帖子访问详情后自动获得译文并保存(再次访问仍有译文);补译失败时详情仍 200 且译文为空、10 分钟内不重试(调用计数不增)。验收:测试失败
- [x] 1.2 GREEN:实现 `CommunityService.postDetail` 懒补译(移除 readOnly)+ 内存冷却标记(失败 10 分钟)。验收:`mvn test` 全绿

## 2. 治理

- [x] 2.1 `openspec validate --strict` 通过 + `mvn test` 全绿。验收:全部通过
