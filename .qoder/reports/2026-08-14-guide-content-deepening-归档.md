# 归档报告:guide-content-deepening

- 日期:2026-08-14
- 归档位置:`openspec/changes/archive/2026-08-14-guide-content-deepening/`
- Schema:spec-driven
- Specs 同步:✓(新增 guide-content 4 个 requirement;修改 city-content 2 个 requirement)
- 任务:19/19 完成,无警告

## 本次变更内容

- 后端:Guide record 族 + City 扩展 guide 字段 + fail-fast 校验扩展(四板块双语、行程 1|3 日、highlights 命中景点名)
- 内容:8 城 × 四板块双语(行程/交通/美食/实用信息含签证),英文第一质量
- 前端:GuideSections 板块区、Lightbox 组件(createPortal + 淡入)、封面与景点卡点击放大、i18n 词典扩展
- 验证:后端 22 测试、前端 8 测试全绿;Browser 子代理实测 lightbox 无闪烁、签证条目两城抽查通过

## 实现期修复记录

1. 任务组 2(内容生产)前移至 1.4 之前:guide 校验生效后生产内容必须跟上,否则 @SpringBootTest 无法加载
2. vitest.config.ts 的 setupFiles 扩展名错误(.ts → .tsx)
3. lightbox 闪烁根因:卡片 hover transform 创建定位上下文,fixed 遮罩相对卡片定位;以 createPortal 渲染到 body 修复
