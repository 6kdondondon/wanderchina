# Proposal: M3 AI 助手（ai-assistant）

## Why

路线图 M3 模块：全站已有 AI 悬浮入口外壳（home-ai-entry，当前显示「即将上线」占位），但没有任何真实 AI 能力。用户在站内探索城市/攻略时缺乏即时问答入口，无法从 AI 推荐直达攻略页。现在兑现该外壳为基于 DeepSeek 的真实旅行问答助手，并形成「AI 推荐 → 跳转攻略页」的内容转化闭环。

## What Changes

- 后端新增 `POST /api/ai/chat` 流式问答接口（SSE），支持多轮对话（会话历史存 HttpSession，不落库）
- 接入 DeepSeek（OpenAI 兼容协议，API key 走环境变量 `DEEPSEEK_API_KEY`），后端代理，key 不暴露给浏览器
- 轻量 RAG：将 8 城「内容索引」（城市 + 景点双语摘要）注入 system prompt，AI 推荐对齐站内内容；回答语言跟随请求语言（en/zh）
- 限流：游客每 IP 20 次/天、登录用户 100 次/天（内存计数），超限返回 429
- 前端：悬浮浮层与 `/ai` 页从「即将上线」占位替换为聊天面板（共用组件），流式渲染、多轮追问、清空对话；回答中命中的站内城市/景点渲染「相关攻略」跳转卡片
- 失败降级：供应商超时/错误时浮层内友好提示并可重试

## Capabilities

### New Capabilities

- `ai-chat`: AI 旅行问答核心能力——流式问答接口、多轮会话、RAG 内容索引、跳转卡片、限流、双语与失败降级

### Modified Capabilities

- `home-ai-entry`: 悬浮浮层内容从「即将上线」占位变为真实聊天面板；`/ai` 独立页从占位页变为全尺寸聊天页（外壳交互不变）

## Impact

- 后端 `server/`：pom.xml 新增 HTTP/SSE 相关依赖；application.yml 新增 DeepSeek 配置（key 走环境变量）；新增 ai 包（Controller/Service/限流器）
- 前端 `web/`：改造 `ai-assistant-entry.tsx` 与 `/ai/page.tsx`，新增聊天组件与测试；i18n 词典扩展
- 外部依赖：DeepSeek API（需用户注册获取 key）；无数据库变更（会话历史不落库）
- 非破坏性变更，现有 API 与页面均不受影响
