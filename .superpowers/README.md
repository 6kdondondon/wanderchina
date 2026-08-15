# .superpowers — 项目级工作流约定

本目录承载 **Superpowers（技能驱动工程方法）** 在本项目的落地约定。技能本体由编码代理环境全局提供（如 Qoder 的 skills），此处只记录**本项目如何串联技能**与项目级规范，供人与代理共同遵守。

## 标准工作流链

| 阶段 | 技能 | 产出落点 |
|---|---|---|
| 1. 需求澄清 | `brainstorming` | `docs/design/` 设计文档 |
| 2. 提案落盘 | OpenSpec propose（`openspec/`） | `openspec/changes/<name>/` 四件套 |
| 3. 隔离与计划 | `using-git-worktrees` + `writing-plans` | git worktree + 原子任务清单 |
| 4. 实现 | `test-driven-development` | `tests/`（RED）→ `src/`（GREEN） |
| 5. 评审 | `requesting-code-review` / `receiving-code-review` | 两阶段评审（规格符合性 → 代码质量） |
| 6. 调试（如遇问题） | `systematic-debugging` | 四阶段根因分析，禁止随机修补 |
| 7. 收尾 | `verification-before-completion` → `finishing-a-development-branch` | 验证清单 + 合并/PR 决策 |
| 8. 归档 | OpenSpec archive | `openspec/changes/archive/` |

## 项目级哲学约定

1. **TDD 优先**：没有先看到测试失败，就不允许写实现代码。
2. **系统化胜过随机**：先分析根因，再动手修复。
3. **简单性至上**：YAGNI——不需要的功能不提前实现；DRY——重复逻辑必须消除。
4. **证据胜过断言**：宣称完成前对照 `verification-before-completion` 清单逐项验证。
5. **子代理隔离**：多任务实现优先 `subagent-driven-development`，每个任务派发独立子代理并做任务级评审。

## 与 OpenSpec 的映射

- OpenSpec 的 `propose` ≈ Superpowers 的 `brainstorming` + `writing-plans`
- OpenSpec 的 `apply` ≈ Superpowers 的 `test-driven-development` + `subagent-driven-development` + `requesting-code-review`
- OpenSpec 的 `archive` ≈ Superpowers 的 `finishing-a-development-branch`
- Harness 层贯穿始终：每阶段成果同步沉淀到 `.qoder/reports/`
