# 任务清单:ai-assistant

> 每项任务遵循 TDD:标注 RED 的任务必须先看到测试失败,再进入对应 GREEN 任务。验收标准即任务完成判据。

## 1. 后端流式问答 API(TDD)

- [x] 1.1 RED:写 `AiChatApiTest`(MockMvc + Fake LLMClient)——流式问答 200 且返回 SSE 增量、空消息/超 500 字符 400 `BAD_REQUEST`、游客超 20 次/天 429 `RATE_LIMITED`、供应商错误 503 `AI_UNAVAILABLE`、超时 504 `AI_TIMEOUT`、清空对话后历史重置。验收:测试失败
- [x] 1.2 GREEN:定义 `LLMClient` 接口 + `LlmMessage`/`ChatRequest` 数据类,测试注入 Fake 实现(返回预置 SSE 行序列)
- [x] 1.3 GREEN:实现 `DeepSeekClient`(JDK HttpClient + `BodyHandlers.ofLines()` 解析 `data:` 行与 `[DONE]` 标记,60s 超时)+ 配置类(`ai.deepseek.*`,key 走 `DEEPSEEK_API_KEY`)
- [x] 1.4 GREEN:实现 `AiChatService`(system prompt 拼接含按语言的内容索引、HttpSession 历史管理 20 条上限、内存限流计数器按自然日)
- [x] 1.5 GREEN:实现 `AiChatController`(`POST /api/ai/chat` SseEmitter 流式、`POST /api/ai/chat/clear` 清空)+ ErrorCode 扩展(`RATE_LIMITED`/`AI_UNAVAILABLE`/`AI_TIMEOUT`)+ GlobalExceptionHandler 扩展。验收:`mvn test` 全绿

## 2. 前端聊天面板(TDD)

- [x] 2.1 RED:写 `ChatPanel` 组件测试(mock fetch 返回 ReadableStream)——流式逐块渲染、发送消息、清空对话、流失败展示错误+重试、回答命中站内城市/景点渲染跳转卡片、未命中不渲染。验收:测试失败
- [x] 2.2 GREEN:实现 `ChatPanel` 组件(消息列表 + 输入框 + 流式渲染 + 相关攻略卡片确定性匹配 + 错误重试 + 清空)
- [x] 2.3 i18n 词典新增 `aiChat` 板块(标题、输入占位、发送、清空、示例提问、相关攻略、错误/重试文案,双语)。验收:词典编译通过
- [x] 2.4 改造 `ai-assistant-entry.tsx` 浮层嵌入 ChatPanel(保留既有焦点管理/遮罩/Esc 交互)+ 更新既有入口测试。验收:`npm test` 全绿
- [x] 2.5 改造 `/ai/page.tsx` 为全尺寸聊天页(空对话引导 + 示例提问点击即发送)。验收:`npm run build` 通过

## 3. 联调与治理

- [x] 3.1 用户注册 DeepSeek 并充值,获取 API key,设置环境变量 `DEEPSEEK_API_KEY`。验收:后端启动日志无 key 缺失告警
- [x] 3.2 真实联调冒烟:流式问答、多轮追问、双语回答、跳转卡片、游客限流 429、清空对话。验收:全部通过
- [x] 3.3 `openspec validate --strict` 通过(含新 delta)。验收:0 失败
- [x] 3.4 全量验证:`mvn test` 全绿 + `npm test` 全绿 + `npm run build` 通过 + 冒烟通过。验收:全部通过
