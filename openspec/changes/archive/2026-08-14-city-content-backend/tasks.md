# 任务清单：city-content-backend

> 每项任务遵循 TDD：标注 RED 的任务必须先看到测试失败，再进入对应 GREEN 任务。验收标准即任务完成判据。

## 1. 后端工程骨架

- [x] 1.1 创建 `server/pom.xml`：Spring Boot 4.1.x parent，依赖 starter-web / starter-actuator / starter-test，Java 21。验收：`mvn -q validate` 通过
- [x] 1.2 创建 `server/src/main/resources/application.yml`：端口 8080、actuator health 暴露。验收：配置可被 Spring Boot 解析（随 1.3 验证）
- [x] 1.3 创建主类 `CityContentApplication`（@SpringBootApplication）。验收：`mvn -q compile` 通过

## 2. 内容模型与加载（TDD）

- [x] 2.1 RED：写 `ContentServiceTest`——合法内容目录加载成功返回 8 城；缺失文件时抛异常且信息含文件名；格式非法时抛异常且信息含解析原因。验收：测试失败（无实现）
- [x] 2.2 GREEN：定义 `City`/`Attraction` record 与 `ContentService`（ClassPathResource + Jackson 解析 + fail-fast）。验收：2.1 测试通过
- [x] 2.3 产出 `beijing.json` 内容样例（5 个景点、双语、图片复用已验证的故宫封面 URL，其余景点按地标策略补图）。验收：启动加载成功，景点数 4~6
- [x] 2.4 产出 `xian.json`、`shanghai.json`、`hangzhou.json`（各 5 个景点；兵马俑/外滩/西湖复用已验证封面）。验收：与 2.3 相同
- [x] 2.5 产出 `guilin.json`、`chengdu.json`（各 5 个景点；漓江/熊猫复用已验证封面）。验收：与 2.3 相同
- [x] 2.6 产出 `chongqing.json`、`suzhou.json`（各 5 个景点；洪崖洞/园林复用已验证封面）。验收：8 城全部加载成功

## 3. REST 端点（TDD）

- [x] 3.1 RED：写 `CityContentApiTest`（MockMvc）——`/api/destinations/hot?limit=8` 契约与降序；limit 缺省/非法/超界；`/api/cities` 列表；`/api/cities/{slug}` 详情含景点；未知 slug 404 + 统一错误体。验收：测试失败
- [x] 3.2 GREEN：实现 `CityContentController` + `GlobalExceptionHandler`（统一错误体、404）。验收：`mvn test` 全绿
- [x] 3.3 写启动冒烟测试（@SpringBootTest 上下文加载 + `/actuator/health` 返回 UP）。验收：测试通过

## 4. 前端联调

- [x] 4.1 `web/next.config.ts` 增加 rewrites（`/api/*` → `http://localhost:8080/api/*`）。验收：dev 启动后 `curl http://localhost:3000/api/actuator/health` 返回 200
- [x] 4.2 `web/src/lib/data/destinations.ts` mock 切换为真实 fetch（保持 `HotDestination` 契约与错误降级）。验收：首页热门卡数据来自后端（Network 面板可见 `/api/destinations/hot` 请求）
- [x] 4.3 攻略页 `web/src/app/guides/[slug]/page.tsx` 服务端 fetch 城市详情，渲染封面 hero、双语简介、城市名（暂不含景点）。验收：8 城攻略页显示对应城市元数据
- [x] 4.4 新增景点卡组件与网格（复用视觉 Token 与卡片视觉语言），接入攻略页。验收：每城攻略页展示 5 个景点卡片，移动端 2 列/桌面 3 列
- [x] 4.5 攻略页 error 边界（后端不可用时双语「内容暂不可用」提示）+ 景点 category 文案接入 i18n 词典。验收：停后端时攻略页显示提示不白屏；zh/en 切换文案正确
- [x] 4.6 默认语言回退值 zh → en（`web/src/lib/i18n/cookies.ts` 的 inferLang 及受影响的读取逻辑）。验收：无 Cookie 且无 Accept-Language 时首页/攻略页默认英文

## 5. 治理与验证

- [x] 5.1 更新 `openspec/config.yaml` context 段：技术栈固化为 Spring Boot 4.1.x + Java 21 + Maven + 纯 REST + JSON 内容文件。验收：`openspec validate --strict` 通过
- [x] 5.2 归档 `init-springboot-skeleton` 变更。验收：`openspec list` 中不再出现该变更
- [x] 5.3 全量验证：`mvn test` 全绿 + 前端 `npm run build` 通过 + 双端联调冒烟（首页热门卡 + 8 城攻略页）。验收：三项全部通过
