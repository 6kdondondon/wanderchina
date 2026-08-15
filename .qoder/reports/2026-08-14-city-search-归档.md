# 归档报告:city-search

- 日期:2026-08-14
- 归档位置:`openspec/changes/archive/2026-08-14-city-search/`
- Schema:spec-driven
- Specs 同步:✓(新增 search 能力 3 个 requirement;home-search 新增 1 个锚点跳转 + 修改 3 个 requirement)
- 任务:12/12 完成,无警告

## 本次变更内容

- 后端:`ContentService.search(q)` 三级范围双语子串搜索(城市/景点/攻略条目)、两级排序(名称命中优先)、上限 8/20/20、`GET /api/search` 端点
- 前端:搜索结果区三组结果卡、锚点跳转(城市→攻略页/景点→#attraction-<id>/攻略条目→#guide-<section>)、搜索页服务端化、空态与降级
- 验证:后端 32 测试、前端 12 测试全绿;联调实测 duck/长城/terracotta 三类命中与空态

## 归档期修复

- home-search delta 的「结果锚点跳转」误置为 MODIFIED(主 spec 无此 requirement),归档 sync 失败;修正为 ADDED 后归档成功(教训:MODIFIED 必须对应主 spec 中已存在的 requirement)
