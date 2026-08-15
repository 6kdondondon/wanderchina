# 设计文档：init-springboot-skeleton

## Context

- 项目现状：仅有治理骨架（Harness/OpenSpec/Superpowers），`src/`、`tests/` 为空，无任何构建文件。
- 约束：Superpowers 工作流要求 TDD（先失败测试后实现）；OpenSpec 要求先规格后代码（见 proposal.md 与 specs/）。
- 环境：需 JDK 21 与 Maven 3.9+（用户本机需自行安装或通过 IDE 管理）。

## Goals / Non-Goals

**Goals:**
- 单模块 Maven 工程，一条 `mvn test` 跑通全部测试
- 服务端渲染页面（Thymeleaf）+ JPA 持久化（H2）的最小闭环
- 测试基础设施可直接支撑 RED-GREEN-REFACTOR

**Non-Goals:**
- 多模块拆分、前端构建工具链（npm/Vite）、生产数据库切换、认证与权限

## Decisions

| 决策 | 选择 | 备选项与理由 |
|---|---|---|
| Spring Boot 版本 | 4.1.x | 4.0.x 于 2026 年底 EOL，新项目从最新稳定线起步；3.5.x 偏保守，无需迁就旧生态 |
| Java 版本 | 21 LTS | 17 LTS 过于保守；25 LTS 较新，生态兼容尚在追赶 |
| 工程结构 | Maven 单模块 | 多模块对单应用形态是过度设计（YAGNI）；未来需要时再拆分 |
| 渲染引擎 | Thymeleaf | Spring Boot 官方自动配置、模板直观；htmx 等增强后续增量引入 |
| 持久层 | Spring Data JPA | 与「H2 起步」策略契合：切 MySQL 只改驱动与方言；MyBatis 被否（骨架期 SQL 可控性无收益，方言迁移成本更高） |
| 包结构 | `com.example.myfirstproject`，按 controller/service/repository/entity 分层 | 分层是 Spring 惯例、职责清晰；DDD 风格对骨架过度设计 |
| 示例实体 | Note（笔记）：id、title、content、createdAt | 最小而有意义的 CRUD 演示，避免引入领域假设 |
| 测试策略 | `@SpringBootTest`（启动冒烟）、MockMvc（页面渲染）、`@DataJpaTest`（持久化） | 三层覆盖对应 specs 中三个能力场景；每层都可独立 RED-GREEN |
| 配置方式 | application.yml | Spring 生态惯例，层级清晰 |

## Risks / Trade-offs

- [Spring Boot 4.1 较新，部分第三方 starter 可能未跟进] → 骨架仅用官方 starter（web、thymeleaf、data-jpa、validation 不引入、actuator），风险可控
- [H2 内存数据易失，重启即清空] → 骨架期刻意接受；生产切换由后续提案处理（JPA 方言切换已验证成本低）
- [Thymeleaf 模板测试断言脆弱（改文案即挂测试）] → MockMvc 断言只检查标题级内容，不断言整页结构
- [JDK 21 环境依赖] → README 记录环境要求，CI 阶段统一镜像版本

## Migration Plan

无存量系统，无需迁移。部署形态为单 jar 运行；回滚即替换旧 jar。
