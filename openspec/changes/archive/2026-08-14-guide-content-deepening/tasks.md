# 任务清单：guide-content-deepening

> 每项任务遵循 TDD：标注 RED 的任务必须先看到测试失败，再进入对应 GREEN 任务。验收标准即任务完成判据。验收基调偏向内容质量：任务组 2 的逐城 review 是本变更的核心验收环节。

## 1. 后端 schema 与校验（TDD）

- [x] 1.1 RED：扩展 `ContentServiceTest`——guide 完整性用例（缺失 guide / 缺四板块之一 / 行程 days 非法 / highlights 为空 → fail-fast 异常；合法 guide → 加载成功）。验收：测试失败（无 guide 校验）
- [x] 1.2 GREEN：定义 `Guide`/`PlanSet`/`DayItem`/`Section`/`GuideItem`/`MustTry` record，`City` 扩展 `guide` 字段，`ContentService.validate` 扩展 guide 校验（四板块 zh/en 非空、days 取值 1|3、每天 highlights ≥1、highlights 命中该城景点 zh/en 名）。验收：`mvn test` 全绿
- [x] 1.3 更新测试夹具 `content-ok/cities/beijing.json`、`shanghai.json` 补充合法 guide 字段（新增夹具 `content-no-guide/cities/` 供缺失用例）。验收：`mvn test` 全绿
- [x] 1.4 RED：扩展 `CityContentApiTest` 详情契约——响应含 `guide` 且四板块双语非空、行程含 1 日/3 日。验收：测试失败
- [x] 1.5 GREEN：确认详情接口序列化输出 guide（record 透传即可，无需新端点）。验收：`mvn test` 全绿

## 2. 内容生产（8 城 guide，验收核心）

- [x] 2.1 产出 `beijing.json` guide 样板：四板块双语（英文第一质量：地道、具体、避免模板化）、1 日/3 日行程（每天主题 + 景点引用 + 提示）。验收：启动加载成功，guide 校验通过
- [x] 2.2 产出 `xian.json`、`shanghai.json`、`hangzhou.json` guide。验收：与 2.1 相同
- [x] 2.3 产出 `guilin.json`、`chengdu.json` guide。验收：与 2.1 相同
- [x] 2.4 产出 `chongqing.json`、`suzhou.json` guide。验收：8 城全部启动加载成功
- [x] 2.5 内容质量 review：逐城对照验收清单（英文文案无机翻感、交通/美食信息具体可执行、行程景点引用与该城 5 景点互证、实用信息面向海外用户视角含签证/支付/网络等）。验收：8 城清单全部通过

## 3. 前端板块区与 lightbox

- [x] 3.1 扩展 `web/src/types/city.ts`：`CityDetail` 新增 `guide` 类型定义（与后端 schema 对应）。验收：类型编译通过
- [x] 3.2 i18n 词典扩展：板块标题（行程/交通/美食/实用信息）与 lightbox 文案（关闭、图片加载失败占位）双语。验收：词典结构编译通过
- [x] 3.3 RED：写 `GuideSection` 组件测试（Vitest）——四板块按「行程→交通→美食→实用信息」顺序渲染、双语切换文案正确、行程天条目与景点引用展示。验收：测试失败
- [x] 3.4 GREEN：实现 `GuideSection` 服务端组件并接入攻略页（景点网格下方）。验收：测试通过
- [x] 3.5 RED：写 `Lightbox` 组件测试——点击图片触发自动呈现、点击遮罩/关闭按钮关闭、图片 onError 显示双语占位。验收：测试失败
- [x] 3.6 GREEN：实现 `Lightbox` 客户端组件，封面 hero 与景点卡接入点击触发。验收：测试通过
- [x] 3.7 联调冒烟：8 城攻略页四板块完整渲染 + lightbox 点开/关闭正常 + zh/en 切换板块文案正确。验收：全部通过

## 4. 治理与验证

- [x] 4.1 `openspec validate --strict` 通过（含新 delta 与主 specs）。验收：0 失败
- [x] 4.2 全量验证：`mvn test` 全绿 + `npm run build` 通过 + 双端联调冒烟（攻略页四板块 + lightbox + 首页回归）。验收：三项全部通过
