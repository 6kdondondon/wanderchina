# 任务清单：init-springboot-skeleton

> 每项任务遵循 TDD：标注 RED 的任务必须先看到测试失败，再进入对应 GREEN 任务。验收标准即任务完成判据。

## 1. 工程基础

- [ ] 1.1 创建 `pom.xml`：Spring Boot 4.1.x parent，依赖 web / thymeleaf / data-jpa / h2 / actuator / starter-test，Java 21。验收：`mvn -q validate` 通过
- [ ] 1.2 创建 `src/main/resources/application.yml`：端口 8080、H2 内存库、JPA ddl-auto 配置、actuator health 暴露。验收：配置可被 Spring Boot 解析（随 2.2 验证）
- [ ] 1.3 创建主应用类 `MyFirstProjectApplication`（@SpringBootApplication）。验收：`mvn -q compile` 通过

## 2. 应用启动与健康检查（web-app-bootstrap）

- [ ] 2.1 RED：写启动冒烟测试 `ApplicationSmokeTest`（@SpringBootTest，断言 ApplicationContext 加载成功）。验收：测试失败（缺实现或加载失败）
- [ ] 2.2 GREEN：补齐必要实现使冒烟测试通过。验收：`mvn test` 通过
- [ ] 2.3 RED：写健康端点测试（MockMvc GET `/actuator/health` → 200 且状态 UP）。验收：测试失败
- [ ] 2.4 GREEN：使健康端点测试通过。验收：`mvn test` 全绿

## 3. 首页渲染（web-app-bootstrap）

- [ ] 3.1 RED：写首页渲染测试 `HomeControllerTest`（MockMvc GET `/` → 200 且响应包含首页标题）。验收：测试失败
- [ ] 3.2 GREEN：实现 `HomeController` + `templates/index.html`（Thymeleaf）。验收：测试通过
- [ ] 3.3 写 404 回归测试（GET 未定义路径 → 404）。验收：测试通过（Spring Boot 默认行为，作为回归保护）

## 4. 数据持久化（data-persistence）

- [ ] 4.1 RED：写 `NoteRepositoryTest` 创建与查询场景（@DataJpaTest：保存 Note 后按 ID 查询，字段一致）。验收：测试失败（编译失败）
- [ ] 4.2 GREEN：实现 `Note` 实体 + `NoteRepository`（extends JpaRepository）。验收：测试通过
- [ ] 4.3 RED：补充更新、删除、测试隔离场景（改字段后查询为新值；删除后查询为空；多测试互不污染）。验收：测试失败
- [ ] 4.4 GREEN：使全部持久化测试通过。验收：`mvn test` 全绿

## 5. 治理同步与全量验证

- [ ] 5.1 更新 `openspec/config.yaml`：context 段技术栈从「未绑定」固化为 Spring Boot 4.1.x + Java 21 + Maven + Thymeleaf + JPA/H2。验收：`openspec validate --strict` 通过
- [ ] 5.2 更新根 `README.md`：补充技术栈说明、环境要求（JDK 21、Maven 3.9+）、运行方式（`mvn spring-boot:run`）。验收：文档与实际工程一致
- [ ] 5.3 全量验证：`mvn test` 全绿 + `openspec validate --strict` 通过 + 应用可启动（`mvn spring-boot:run` 冒烟）。验收：三项全部通过
