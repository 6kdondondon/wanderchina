# AGENTS.md — AI 编码代理总纲

本文件是所有 AI 编码代理在本项目中的行动宪章。项目工作方式融合三大理念：
**Harness**（生命周期治理）、**OpenSpec**（规格驱动）、**Superpowers**（技能驱动工程方法）。

## 一、三大支柱

### 1. Harness —— 生命周期治理层（`.qoder/`）

- 会话成果、持久报告、项目反馈统一沉淀到 `.qoder/`，不得只留在聊天记录里。
- 每个批次完成时、遇到重大设计决策或风险时，主动向用户汇报。
- 修复问题必须做根因分析与修复规划，禁止只修表面症状。

| 目录 | 用途 |
|---|---|
| `.qoder/reports/` | 批次报告、会话成果、持久化报告 |
| `.qoder/feedback/` | 人类反馈、教训沉淀、可复用经验 |
| `.qoder/rules/` | 项目规则（代理自动读取） |

### 2. OpenSpec —— 规格驱动层（`openspec/`）

- **先规格后代码**：任何新功能或变更，必须先在 `openspec/changes/<name>/` 落提案，经确认后才能写实现代码。
- `openspec/specs/` 是已批准需求的单一事实来源；`openspec/changes/` 是进行中变更；`openspec/changes/archive/` 是历史归档。
- 每份变更包含四件套：
  - `proposal.md` —— 为什么做、改什么、影响范围
  - `tasks.md` —— 实现检查清单（原子任务）
  - `design.md` —— 技术方案
  - `specs/` —— 需求增量（ADDED / MODIFIED / REMOVED Requirements + Scenario）
- 工作流：propose（提案）→ apply（实现）→ archive（归档）。
- `openspec/config.yaml` 承载项目上下文、工件规则与操作指引（context/rules/operations），参与每次 OpenSpec 请求。

### 3. Superpowers —— 技能驱动工程方法层（`AGENTS.md` + `.superpowers/`）

- **任何动作之前先检查适用技能**（using-superpowers 总纲），包括澄清性提问、探索代码库。
- 标准工作流链：
  `brainstorming` → `using-git-worktrees` → `writing-plans` → `subagent-driven-development` / `executing-plans` → `test-driven-development` → `requesting-code-review` → `finishing-a-development-branch`
- 哲学四条：TDD 优先；系统化胜过随机修补；简单性至上；证据胜过断言。

## 二、强制工作流（三支柱串行）

1. **需求模糊** → `brainstorming`：苏格拉底式澄清，设计文档落 `docs/design/`。
2. **提案** → OpenSpec propose：在 `openspec/changes/<name>/` 落四件套，人类确认。
3. **隔离与计划** → `using-git-worktrees` 建隔离分支 + `writing-plans` 拆 2–5 分钟原子任务。
4. **实现** → `test-driven-development`：先在 `tests/` 写失败测试（RED），再在 `src/` 写最小实现（GREEN），重构（REFACTOR）。每任务完成做两阶段评审（规格符合性 → 代码质量）。
5. **验证与归档** → `verification-before-completion` 对照清单验证 → `finishing-a-development-branch` 决定合并方式 → OpenSpec archive 归档规格。
6. **Harness 贯穿全程** → 每步在 `.qoder/reports/` 与 `.qoder/feedback/` 沉淀报告与教训。

## 三、红线（违反即不合格）

- 规格未获人类确认前，不得编写实现代码。
- 未先看到测试失败（RED），不得编写实现代码。
- 未经 `verification-before-completion` 验证，不得宣称完成。
- 报告与反馈必须落盘 `.qoder/`，不得只存在于聊天上下文。
- 调试必须走 `systematic-debugging` 四阶段根因分析，禁止随机修补。
