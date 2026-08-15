# 任务清单:community-tags-images

> 每项任务遵循 TDD:标注 RED 的任务必须先看到测试失败,再进入对应 GREEN 任务。

## 1. 后端:标签与图片上传(TDD)

- [x] 1.1 RED:扩展 `CommunityApiTest`——发帖携带最多 3 个自定义标签(超出/超长 422);列表按 `tag` 参数筛选;图片上传 201 返回 URL、超 2MB 422、类型非法 422、未登录 401。验收:测试失败
- [x] 1.2 GREEN:实现 `CommunityPost.tags` 字段与 DTO 标签数组、列表 `tag` LIKE 筛选、`POST /api/community/images`(multipart + 大小/类型校验 + 本地 `upload.dir` 存储)+ `/uploads/**` 静态映射。验收:`mvn test` 全绿

## 2. 前端:标签与插图交互(TDD)

- [x] 2.1 RED:写组件测试——发帖表单标签输入(≤3 个)与「插入图片」按钮(上传后插入 Markdown 语法);详情页渲染图片(响应式);社区页标签 chip 展示与点击筛选链接。验收:测试失败
- [x] 2.2 GREEN:实现发帖页标签输入 + 图片上传交互;详情页图片渲染样式;社区页标签展示与 `?tag=` 筛选;i18n 新增标签/插图文案(双语)。验收:测试全绿
- [x] 2.3 验证:`npm run build` 通过。验收:无类型错误

## 3. 联调与治理

- [x] 3.1 联调冒烟:发帖(含标签+图片)→ 详情渲染 → 标签筛选。验收:全部通过
- [x] 3.2 `openspec validate --strict` 通过。验收:0 失败
- [x] 3.3 全量验证:`mvn test` + `npm test` + `npm run build` 全绿。验收:全部通过
