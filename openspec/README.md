# openspec — 规格驱动开发层

本目录遵循 **OpenSpec（Spec-driven development）** 规范：先规格后代码，规格是项目需求的单一事实来源。

## 结构

```
openspec/
├── config.yaml    # 配置：项目上下文、工件规则、操作指引
├── specs/         # 已批准的主规格 —— 当前系统的「真相」
│   └── <capability>/spec.md
└── changes/       # 进行中的变更提案
    ├── <change-name>/
    │   ├── proposal.md   # 为什么做、改什么、影响范围
    │   ├── tasks.md      # 实现检查清单（原子任务）
    │   ├── design.md     # 技术方案（可选，复杂变更必写）
    │   └── specs/        # 需求增量：ADDED / MODIFIED / REMOVED Requirements
    │       └── <capability>/spec.md
    └── archive/   # 已归档的变更（YYYY-MM-DD-<change-name>/）
```

## 工作流

1. **propose**：新需求先在 `changes/<name>/` 落四件套，人类审阅通过前不得写代码。
2. **apply**：按 `tasks.md` 逐项实现，每项任务遵循 TDD。
3. **archive**：变更完成后，把增量规格合并进 `specs/`，变更目录移入 `archive/`。

## 规格写法示例

```markdown
## ADDED Requirements

### Requirement: 主题切换
应用 SHALL 支持用户切换亮/暗主题，默认跟随系统偏好。

#### Scenario: 用户切换主题
- **WHEN** 用户点击主题切换按钮
- **THEN** 应用切换主题并持久化用户选择
```

## 哲学

fluid not rigid（灵活不僵化）· iterative not waterfall（迭代非瀑布）· easy not complex（简单不复杂）· 为存量项目而生，也适合全新项目。

参考：https://github.com/Fission-AI/OpenSpec
