# my-first-project

基于 **Harness + OpenSpec + Superpowers** 三大理念初始化的 AI 编码开发项目。本项目的目标不是绑定某一门语言，而是先建立一套让「人 + AI 编码代理」高效协作的工程治理骨架。

## 三大支柱

| 支柱 | 位置 | 理念 |
|---|---|---|
| **Harness** | `.qoder/` | 外层代理框架的生命周期治理：会话成果、持久报告、项目反馈、修复规划等工件统一沉淀 |
| **OpenSpec** | `openspec/` | 规格驱动开发（SDD）：先规格后代码，规格是单一事实来源，工作流 propose → apply → archive |
| **Superpowers** | `AGENTS.md` + `.superpowers/` | 技能驱动工程方法：TDD 优先、系统化胜过随机修补、简单性至上、证据胜过断言 |

## 目录结构

```
my-first-project/
├── AGENTS.md                  # AI 编码代理总纲（工作流宪法）
├── README.md                  # 本文件
├── .gitignore
├── .qoder/                    # ① Harness 层：代理生命周期工件
│   ├── rules/                 #   项目规则（代理自动读取）
│   ├── reports/               #   持久化报告（批次/会话成果）
│   ├── feedback/              #   项目反馈（人类反馈、教训沉淀）
│   ├── skills/                #   OpenSpec 项目级技能（6 个，openspec init 生成）
│   └── commands/opsx/         #   OpenSpec 斜杠命令（/opsx:propose 等 6 个）
├── .superpowers/              # ② Superpowers 层：项目级工作流约定
├── openspec/                  # ③ OpenSpec 层：规格驱动开发
│   ├── config.yaml            #   项目上下文、工件规则、操作指引
│   ├── specs/                 #   已批准的主规格（单一事实来源）
│   └── changes/               #   进行中的变更提案
│       └── archive/           #   已归档的变更
├── docs/
│   └── design/                # brainstorming 产出的设计文档
├── src/                       # 源代码（TDD 的最小实现落点）
└── tests/                     # 测试（RED 阶段先落点）
```

## 工作流速览

1. **探索/头脑风暴**：需求模糊时用 brainstorming 或 `/opsx:explore` 澄清，设计文档沉淀到 `docs/design/`
2. **提案**：`/opsx:propose` 在 `openspec/changes/<name>/` 生成 proposal / tasks / design / specs 四件套，人类审阅通过后才动代码
3. **隔离**：`using-git-worktrees` 建立隔离工作区，`writing-plans` 拆解 2–5 分钟的原子任务
4. **实现**：TDD 的 RED-GREEN-REFACTOR 循环（先写失败测试到 `tests/`，再写最小实现到 `src/`），每任务两阶段评审
5. **归档**：`verification-before-completion` 验证 → `finishing-a-development-branch` 收尾 → OpenSpec archive

## 工程运行（WanderChina 城市旅游站）

- **前端 `web/`**（Next.js 16 App Router + Tailwind CSS）：
  先 `cd web`，再 `npm install`，然后 `npm run dev` → http://localhost:3000（dev 经 rewrites 代理 `/api/*` 至本地后端）
- **后端 `server/`**（Spring Boot 4.1 + Java 21，纯 REST，需 JDK 21 与 Maven 3.9+）：
  先 `cd server`，再 `mvn spring-boot:run` → http://localhost:8080
- **测试**：前端 `cd web && npm test`（Vitest）；后端 `cd server && mvn test`（JUnit 5 + MockMvc）
- **联调**：先启动后端，再启动前端；内容为 8 城双语 JSON（`server/src/main/resources/content/cities/`），启动时 fail-fast 校验

> 注：Windows PowerShell 5.1 不支持 `&&`，请用分号 `;` 分隔或逐行执行（如 `cd web; npm install; npm run dev`）。

## OpenSpec CLI（已集成）

- CLI v1.8.0 已全局安装，并在本目录完成 `openspec init --tools qoder`
- `.qoder/commands/opsx/` 提供 6 个斜杠命令，`.qoder/skills/` 提供 6 个对应技能
- **重启 IDE 后新命令生效**，即可用 `/opsx:propose "你的想法"` 开始第一个变更
- 升级：`npm install -g @fission-ai/openspec@latest` 后在项目内运行 `openspec update`

## 参考资源

- OpenSpec: https://github.com/Fission-AI/OpenSpec
- Superpowers: https://github.com/obra/superpowers
