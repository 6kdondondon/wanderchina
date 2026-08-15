# M3 AI 助手（ai-assistant）复盘报告

> 日期：2026-08-14 ｜ 变更：ai-assistant（已归档 2026-08-14-ai-assistant）｜ Schema：spec-driven

## 交付结果

| 指标 | 数值 |
|------|------|
| 任务完成 | 14/14 |
| 后端测试 | 62/62 全绿（新增 AiChatApiTest 10 个） |
| 前端测试 | 27/27 全绿（新增 ChatPanel 8 个 + 浮层 3 个） |
| openspec validate | 15/15（新增 ai-chat 主 spec） |
| 真实 LLM 冒烟 | 流式/多轮/双语/清空/429 全部通过 |
| Token 成本 | 全程约 8 次真实调用，约 0.1 元 |

## 架构落地

- 后端：`LLMClient` 抽象 + `DeepSeekClient`（JDK HttpClient 手写 OpenAI 兼容协议，零新依赖）+ `SseEmitter` 流式 + 内存限流（游客 20/天、登录 100/天）+ HttpSession 会话历史（20 条上限）
- 前端：ChatPanel（浮层与 /ai 页共用）+ react-markdown 渲染 + 确定性匹配跳转卡片 + AbortController 流生命周期管理
- RAG：8 城双语内容索引注入 system prompt（约 1K tokens/次，成本可忽略）

## 关键教训（按价值排序）

### 1. SSE 多行 data 拼接——"分条丢失"的根因
后端 `SseEmitter` 把 payload 内换行拆成多个 `data:` 行；前端若逐行追加而不按 SSE 规范拼接，**换行在传输层丢失**，任何排版层修复都无效。必须按规范：连续 `data:` 行累积、空行 flush 时以 `\n` 拼接。

### 2. LLM 输出缺空行，CommonMark 不识别
DeepSeek 输出的列表/标题前常缺空行，CommonMark 解析为单一段落。前端需 normalize（按行扫描块类型，块边界补空行）+ `remark-breaks` 双保险。

### 3. 流式 UI 必须管理流生命周期
清空对话时进行中的流仍在回调 → 追加到空列表崩溃（`undefined.content`）。修复：AbortController 在清空/新提问时中止旧流 + 空列表防御检查 + 竞态回归测试。

### 4. `produces=text/event-stream` 锁死错误体 Content-Type
Controller 声明 produces 后，同步异常（限流/校验/供应商错误）的 JSON 错误体无法写入（"No converter with preset Content-Type"）。修复：不声明 produces，成功路径手动 `setContentType`，异常处理器用 `@ResponseStatus` 直接返回错误体。

### 5. mvn spring-boot:run 的 fork 进程难以终止
Windows 下 mvn fork 的 java 子进程在 mvn 被杀后存活并持续占 8080，且反复抢占。修复：改用 `java -jar` 直跑打包产物，进程树简单可控。

### 6. PowerShell 冒烟工具链细节
- `Invoke-WebRequest` 处理 SSE 响应有兼容问题（NullReference）；用 `curl.exe -s -N` 更可靠
- PowerShell 5.1 调用 curl.exe 会吞掉 JSON 内双引号（请求体变非法 JSON）；body 必须写文件 + `--data-binary @file`
- PowerShell `$pid` 是只读变量，循环变量需避开

### 7. Jackson 3 序列化不抛受检 IOException
`JsonMapper.writeValueAsString` 不声明受检异常，多余的 try/catch IOException 反而编译失败。

## UX 迭代轨迹（用户反馈驱动）

1. 「对话太紧凑没结构」→ Markdown 渲染（react-markdown + .md-chat 排版 + prompt 结构化指令）
2. 「界面里也要中英双语」→ 面板内 中/EN 切换器（复用 LanguageProvider）
3. 「生成的内容也得中英对照」→ 索引双语化 + prompt 专有名词对照指令
4. 「分段问题依然没解决」→ 根因修复：SSE 换行拼接 + normalizeMarkdown + remark-breaks
5. 「清空时崩溃」→ AbortController 流生命周期管理

## 遗留事项

- M4 社区：唯一未实现模块（UGC 游记，依赖 M5 已就绪）
- 若未来需要：会话历史持久化（MySQL）、AI 推荐→一键收藏联动、向量库 RAG
