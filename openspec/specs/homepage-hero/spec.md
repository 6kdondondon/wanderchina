# homepage-hero Specification

## Purpose
提供 WanderChina 首页首屏品牌区：主视觉背景图、双语品牌标语与副标题、搜索跳转，以及对应的降级与无障碍行为。
## Requirements
### Requirement: Hero 区渲染
系统 SHALL 在首页根路径渲染 Hero 区：背景主视觉、品牌标语、副标题、搜索框四要素。

#### Scenario: 访问首页
- **WHEN** 用户访问 `/`
- **THEN** 渲染背景图（带 blur 占位，加载完成后平滑过渡）、标语、副标题、搜索框
- **AND** 文案与图片 alt 均为当前语言

### Requirement: 搜索提交与校验
系统 SHALL 将搜索关键词编码后跳转 `/search?q=<关键词>`，并拦截无效输入。

#### Scenario: 提交有效关键词
- **WHEN** 用户输入关键词并按 Enter 或点击搜索按钮
- **THEN** 跳转 `/search?q=<trim 后关键词>`，query 经 encodeURIComponent 编码

#### Scenario: 空输入拦截
- **WHEN** 输入为空或纯空白时提交
- **THEN** 不跳转，焦点保持在搜索框

#### Scenario: 超长输入
- **WHEN** 输入超过 100 字符
- **THEN** 输入被限制在 100 字符，界面无溢出

### Requirement: 背景图失败降级
系统 SHALL 在背景图加载失败时展示后备渐变背景，不影响其余内容。

#### Scenario: 图片请求失败
- **WHEN** 背景主视觉请求失败
- **THEN** 显示预定义渐变背景（海子深水渐变）
- **AND** 标语、副标题、搜索框正常渲染，页面不白屏

### Requirement: 响应式与无障碍
Hero 区 SHALL 按 mobile-first 适配断点，并支持键盘操作与读屏访问。

#### Scenario: 断点适配
- **WHEN** 视口 < 640px
- **THEN** 单列排版，加载移动端尺寸图片资源
- **WHEN** 视口 ≥ 1024px
- **THEN** 加载高分辨率资源，留白与字号增大，任意断点无水平溢出

#### Scenario: 键盘与读屏
- **WHEN** 用户使用 Tab 导航
- **THEN** 搜索框可聚焦且 Enter 提交
- **AND** 搜索框具备 aria-label，搜索按钮具备可访问名称

