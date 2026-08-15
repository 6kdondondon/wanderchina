# 归档报告：init-springboot-skeleton

- 日期：2026-08-14
- 归档位置：`openspec/changes/archive/2026-08-14-init-springboot-skeleton/`
- Schema：spec-driven
- Specs 同步：**不同步**（该变更从未实现，0/17 任务；其 Thymeleaf 服务端渲染 + JPA/H2 选型已被 `city-content-backend` 变更否决——纯 REST JSON + 无数据库，同步会把已废弃决策写入主 specs）
- 警告：归档时 17 项任务全部未完成（该变更为被取代的探索性变更，已由 `city-content-backend` 承接并实现）

## 取代关系

`city-content-backend`（进行中）是本变更的实际承接者：
- 修订了 Thymeleaf 形态为纯 REST JSON API
- 移除了 JPA/H2/Thymeleaf 依赖
- 目录结构由根 `src/` 调整为 `server/`（与 `web/` 同级对称）
