# Spec: home-search

> WanderChina「搜索结果页」——Hero 搜索框的跳转目标页规格文档
>
> 技术栈：React + Next.js App Router · Tailwind CSS + shadcn/ui · mobile-first
>
> 视觉引用：`specs/visual-design.md`

## 1. 模块边界

### 包含

- **路由**：`/search`，读取 URL query 参数 `q`（Hero 跳转目标）
- **搜索框复用**：页面顶部保留搜索框（与 Hero 同款交互），预填当前关键词，可修改并再次提交（更新 URL 不刷新）
- **关键词回显**：展示「『关键词』的搜索结果」（双语，`decodeURIComponent` 正确还原中文）
- **结果占位区**：首版展示空态占位——「搜索功能建设中，敬请期待」（双语）；搜索结果接入为后续变更
- **无关键词态**：直接访问 `/search` 无 `q` 参数时，展示引导文案「输入关键词开始搜索」
- **Suspense 边界**：`useSearchParams` 读取必须包裹 Suspense（Next.js App Router 构建约束）
- **响应式**：mobile-first，内容容器复用 `PageContainer`（max-w-6xl）

### 不包含

- 真实搜索能力：城市/景点/帖子检索、结果排序、高亮（后续提案）
- 联想词、热搜词、搜索历史
- 筛选器、分页
- 后端搜索接口调用（首版不发起任何数据请求）

## 2. 核心场景

### SC-01 带关键词访问（正常路径）

- **WHEN** 用户从 Hero 提交关键词跳转至 `/search?q=<encoded>`
- **THEN** 页面顶部渲染搜索框并预填该关键词
- **AND** 展示「『关键词』的搜索结果」标题（当前语言）
- **AND** 结果区显示「搜索功能建设中」占位（当前语言）

### SC-02 中文关键词还原（正常路径）

- **WHEN** 用户提交中文关键词（如 `北京`，URL 中为 `%E5%8C%97%E4%BA%AC`）
- **THEN** 页面正确解码并展示「北京」，无乱码

### SC-03 再次搜索（正常路径）

- **WHEN** 用户在搜索框修改关键词并提交
- **THEN** URL query 更新为新关键词（`router.replace`，无整页刷新）
- **AND** 标题与回显同步更新；无新请求发出（首版无检索）

### SC-04 无关键词访问（异常路径）

- **WHEN** 用户直接访问 `/search`（无 `q` 参数）
- **THEN** 展示引导文案「输入关键词开始搜索」（当前语言）
- **AND** 搜索框为空并聚焦，无报错

### SC-05 空关键词提交（异常路径）

- **WHEN** 用户在搜索页提交空/纯空白输入
- **THEN** 不更新 URL，焦点保持在搜索框

### SC-06 移动端适配（响应式路径）

- **WHEN** 视口宽度 < 640px
- **THEN** 搜索框全宽、占位与标题单列布局，无水平溢出
- **WHEN** 视口宽度 ≥ 1024px
- **THEN** 搜索框居中最大宽度（如 640px），标题与占位居左对齐

## 3. 数据结构

### 3.1 组件划分

| 组件 | 类型 | 职责 |
|---|---|---|
| `SearchPage` | 服务端组件（页面外壳） | 读取 searchParams，组织页面布局（需 Suspense 包裹查询读取逻辑） |
| `SearchBox` | 客户端组件 | 可复用搜索框：预填、校验、提交更新 URL |
| `SearchResultPlaceholder` | 服务端组件 | 空态/建设占位区 |

### 3.2 Props 定义（TypeScript）

```ts
// 页面参数：Next.js App Router searchParams（服务端可用）
// /search?q=<string>

interface SearchPageProps {
  searchParams: {
    q?: string;            // 关键词，URL 编码；decodeURIComponent 后使用
  };
}

// SearchBox Props（与 Hero 内搜索框同款交互契约）
interface SearchBoxProps {
  initialKeyword: string;  // 预填关键词（解码后）
  placeholder: string;     // 当前语言占位文案
  maxLength?: number;      // 默认 100
  onSubmit: (keyword: string) => void;  // 内部 router.replace(`/search?q=${encodeURIComponent(k)}`)
}

// 文案（i18n 词典）
// zh: resultTitle「「{kw}」的搜索结果」；building「搜索功能建设中，敬请期待」；emptyGuide「输入关键词开始搜索」
// en: "Results for \"{kw}\"" / "Search is under construction, stay tuned" / "Type a keyword to start searching"
```

### 3.3 约束

| 字段/项 | 约束 |
|---|---|
| 路由 | `/search`；`q` 为唯一参数；读取前 decodeURIComponent |
| Suspense | 使用 `useSearchParams` 的客户端逻辑必须包裹 `<Suspense>`，否则构建报错 |
| 提交方式 | 更新 URL 用 `router.replace`（不产生多余历史记录），无整页刷新 |
| 空值拦截 | 空白关键词不更新 URL（与 Hero SC-04 一致） |
| 长度 | maxLength 100（与 Hero 一致） |
| 首版范围 | 不发起任何后端请求；结果区为占位 |
| 视觉 | 容器 `max-w-6xl`；搜索框沿用 Hero 同款样式（金山金 CTA） |

## 4. 验收标准（ACCEPTANCE Checklist）

- [ ] 从 Hero 提交关键词跳转 `/search?q=...` 后，搜索框预填正确、标题展示「『关键词』的搜索结果」
- [ ] 中文/特殊字符关键词解码无乱码
- [ ] 修改关键词再次提交后 URL 更新（router.replace）、标题与回显同步、无整页刷新
- [ ] 直接访问 `/search` 无参数时显示引导文案，搜索框空且聚焦，无报错
- [ ] 空/纯空白提交不更新 URL
- [ ] 结果占位区展示「搜索功能建设中」双语文案，无任何数据请求发出
- [ ] <640px 全宽单列无溢出；≥1024px 搜索框居中限宽
- [ ] 使用 useSearchParams 的组件已包裹 Suspense，构建通过
- [ ] `npm run build` 通过，无类型错误与 ESLint 告警
