# init-springboot-skeleton

## Why

my-first-project 目前只有治理骨架（Harness/OpenSpec/Superpowers），尚无任何可运行的代码。技术方向已在探索中确认（Java + Spring Boot + Maven 的服务端渲染应用），本变更是项目的第一个工程变更：落地一个可运行、可测试的前后端开发框架骨架，并把技术栈固化进项目约定。

## What Changes

- 新增 Maven 单模块工程结构（pom.xml、标准 src/main/java、src/test/java 目录）
- 引入 Spring Boot 4.1.x + Java 21 LTS 作为运行时与语言基线
- 引入 Thymeleaf 服务端渲染：应用启动后可访问示例首页
- 引入 Spring Data JPA + H2 内存库：提供可读写的示例实体，验证持久层闭环
- 引入 Spring Boot Starter Test：MockMvc + JPA 测试基础设施，跑通 RED-GREEN-REFACTOR 循环
- 更新 openspec/config.yaml 上下文：技术栈从「未绑定」固化为上述组合
- 明确 YAGNI 边界：认证、国际化、文件上传、Docker 部署不进入本变更

## Capabilities

### New Capabilities

- `web-app-bootstrap`: 应用启动与 Thymeleaf 页面渲染能力（应用可启动、示例首页可访问）
- `data-persistence`: 基于 Spring Data JPA + H2 的数据持久化能力（示例实体可读写）

### Modified Capabilities

（无，本变更引入的是全新能力）

## Impact

- 新增 `pom.xml` 及标准 Maven 目录结构
- 新增 `src/main/java`（应用入口、Controller、Service、Entity、Repository）与 `src/main/resources`（application.yml、templates、static）
- 新增 `src/test/java`（MockMvc 页面渲染测试、Repository 持久化测试）
- 更新 `openspec/config.yaml` 的 context 段（技术栈固化）
- 项目根目录治理文档（README.md 等）同步小幅更新
