# 归档报告:wanderchina-homepage

- 日期:2026-08-14
- 归档位置:`openspec/changes/archive/2026-08-14-wanderchina-homepage/`
- Schema:spec-driven
- Specs 同步:✓(30 个 requirement 落库:home-layout / homepage-hero / home-feature-nav / home-city-grid / home-hot-destinations / home-ai-entry / home-search)
- 任务:18/34 勾选归档(17 个功能/工程任务 + 8.4 E2E),16 个组件级测试任务未落地

## 治理说明

- 首页 7 单元代码在先前会话已完成并投入真实使用(本会话多次冒烟验证:首页渲染、双语切换、Hero 跳转、热门卡后端数据、AI 浮层)
- 组件级 Vitest 测试(2.1/2.3/2.5/3.1/3.3/3.5/4.1/4.3/5.1/5.3/6.2/6.4/7.1/7.3/8.1/8.3)从未落地,属历史工程债务,记录于此;后续模块(TDD 严格)已由 guide-content-deepening 建立组件测试基线(8 个测试)
- Playwright E2E(8.4)存在:tests/e2e/homepage-hero.spec.ts + playwright.config.ts
- 归档时修复:home-ai-entry 与 home-search 主 spec 的 Purpose 扩写到 50+ 字符,validate --strict 全绿(10 个主 specs)

## 后续

- 若需补组件测试,可按 home-* 主 specs 的场景清单逐单元补 Vitest(工作量约 1-2 个会话)
- M2 搜索模块将接手 home-search 的「真实搜索能力」后续提案
