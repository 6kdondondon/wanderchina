# 任务清单:community-feed

> 每项任务遵循 TDD:标注 RED 的任务必须先看到测试失败,再进入对应 GREEN 任务。

## 1. 社区聚合页(TDD)

- [x] 1.1 RED:写 `CommunityFeed` 组件测试——渲染 80 帖卡(封面、城市、双语名、导语摘要)、点击跳转 `/guides/<slug>/<id>`、zh/en 切换、断点类名(移动 2 列/桌面 3 列)、失败降级展示双语提示与重试按钮。验收:测试失败
- [x] 1.2 GREEN:实现 `CommunityFeed`/`CommunityCard` 组件 + 重写 `app/community/page.tsx` 为服务端组件(聚合 8 城详情,失败降级 + 重试)+ i18n 词典新增 `community` 板块(双语)。验收:测试全绿
- [x] 1.3 验证:`npm test` 全绿 + `npm run build` 通过。验收:全部通过
