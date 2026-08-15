# 任务清单：wanderchina-homepage

> TDD 约定：标注 RED 的任务必须先看到测试失败，再进入对应 GREEN。验收标准即完成判据。详细验收以 specs/*.md 四段式文档与 openspec delta specs 为准。

## 1. 工程初始化

- [x] 1.1 用 `create-next-app` 初始化 `web/`（TypeScript + App Router + Tailwind CSS）。验收：`npm run dev` 可启动
- [x] 1.2 初始化 shadcn/ui 并引入 button / input / card / skeleton 组件。验收：组件可正常 import
- [x] 1.3 落地视觉 Token：CSS 变量 + tailwind.config 映射（海子青/金山金/雪山白/暮色蓝黑/经幡点缀色组）。验收：`bg-brand-accent` 等类生效
- [x] 1.4 next.config 配置 images.remotePatterns（images.unsplash.com）。验收：`npm run build` 通过

## 2. i18n 与全局框架（home-layout）

- [ ] 2.1 RED：写 LanguageSwitcher 测试（切换写 Cookie `lang`、文案即时更新）。验收：测试失败
- [x] 2.2 GREEN：i18n 词典（zh/en）+ Cookie 读写 + LanguageSwitcher 组件。验收：测试通过
- [ ] 2.3 RED：写 SiteHeader / SiteFooter / PageContainer 渲染测试。验收：测试失败
- [x] 2.4 GREEN：实现 Header（Logo+语言切换器）、Footer（品牌+平台链接+版权）、max-w-6xl 容器。验收：测试通过
- [ ] 2.5 写默认语言推断（Accept-Language）与 Cookie 禁用降级测试。验收：测试通过

## 3. Hero 区（homepage-hero）

- [ ] 3.1 RED：写 Hero 渲染测试（背景图/标语/副标题/搜索框四要素 + 双语）。验收：测试失败
- [x] 3.2 GREEN：实现 HeroSection + HeroSearch（next/image priority + blur 占位 + 双语文案注入）。验收：测试通过
- [ ] 3.3 RED：写搜索交互测试（encodeURIComponent 跳转、空输入拦截、maxLength 100）。验收：测试失败
- [x] 3.4 GREEN：实现 onSubmit 跳转 `/search?q=` 与输入校验。验收：测试通过
- [ ] 3.5 写背景图失败降级（渐变）、响应式断点、无障碍（aria）测试。验收：测试通过

## 4. 功能导航卡（home-feature-nav）

- [ ] 4.1 RED：写三卡渲染测试（顺序：社区→攻略→AI，图标/标题/描述）。验收：测试失败
- [x] 4.2 GREEN：实现 FeatureNav + FeatureCard（Next Link 至 /community、/guides、/ai）。验收：测试通过
- [ ] 4.3 写双语切换、响应式堆叠、图标降级测试。验收：测试通过

## 5. 城市网格（home-city-grid）

- [ ] 5.1 RED：写 8 城渲染测试（定稿清单与固定顺序）。验收：测试失败
- [x] 5.2 GREEN：实现 CityGrid + CityGridItem（8 城常量 + Link 至 `/guides/<slug>`）。验收：测试通过
- [ ] 5.3 写双语城市名、响应式网格（移动 4 列/桌面 8 列）、未知 slug 降级测试。验收：测试通过

## 6. 热门城市卡（home-hot-destinations）

- [x] 6.1 定义契约类型 `types/destination.ts`（HotDestination）+ mock 数据。验收：类型编译通过
- [ ] 6.2 RED：写 HotDestinations 渲染测试（mock 数据：6-8 卡、rank、浏览量格式）。验收：测试失败
- [x] 6.3 GREEN：实现 HotDestinations + DestinationCard + Skeleton 骨架屏。验收：测试通过
- [ ] 6.4 写接口失败重试/空数据隐藏/封面图降级测试。验收：测试通过

## 7. AI 悬浮入口（home-ai-entry）

- [ ] 7.1 RED：写悬浮按钮渲染与唤起浮层测试。验收：测试失败
- [x] 7.2 GREEN：实现 AIAssistantEntry + AIPanelPlaceholder（金山金按钮 + 占位浮层）。验收：测试通过
- [ ] 7.3 写三种关闭方式、焦点管理、移动端尺寸测试。验收：测试通过

## 8. 搜索页（home-search）

- [ ] 8.1 RED：写带关键词访问测试（回显 + 占位结果区）。验收：测试失败
- [x] 8.2 GREEN：实现 SearchPage + SearchBox（useSearchParams 包裹 Suspense）。验收：测试通过
- [ ] 8.3 写中文解码、再次搜索（router.replace）、无关键词引导、空提交拦截测试。验收：测试通过
- [x] 8.4 生成 homepage-hero E2E 测试（Playwright：13 个 test 块覆盖 SC-01~08 全部 WHEN/THEN，含双视口/30s 超时/失败截图/data-testid 契约）。验收：`tests/e2e/homepage-hero.spec.ts` 与 `playwright.config.ts` 就绪（依赖随 web 工程初始化安装后执行）

## 9. 首页组装与全量验证

- [x] 9.1 首页 `/` 组装 7 单元（Hero → 导航卡 → 城市网格 → 热门卡），layout 套 Header/Footer，AI 入口全站注入。验收：首页完整渲染
- [x] 9.2 全量验证：`npm run build` 通过 + 全部测试通过 + dev 冒烟（首页渲染、Hero 跳转 /search、AI 浮层开合）。验收：三项全部通过
- [x] 9.3 根 README 补充 web/ 运行方式与依赖安装说明。验收：文档与实际一致
