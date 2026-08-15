# ai-chat Specification

## Purpose

提供 WanderChina AI 旅行问答能力：流式对话接口、多轮会话、站内内容对齐的推荐、相关攻略跳转卡片、限流与双语作答，形成从提问到攻略页的转化闭环。
## Requirements
### Requirement: 流式问答接口

系统 SHALL 提供 `POST /api/ai/chat` 接口，接收用户消息并以 SSE 流式返回 AI 回答。

#### Scenario: 成功流式问答

- **WHEN** 客户端发送合法消息（非空且不超过 500 字符）请求问答接口
- **THEN** 响应为 `text/event-stream`，AI 回答以多个增量块推送直至完成
- **AND** 回答语言与请求语言一致（en 或 zh）

#### Scenario: 输入校验

- **WHEN** 消息为空或超过 500 字符
- **THEN** 返回 400 与统一错误体，code 为 `BAD_REQUEST`，且不调用 LLM 供应商

#### Scenario: 供应商错误

- **WHEN** LLM 供应商 API 不可用或返回错误
- **THEN** 返回 503 与统一错误体，code 为 `AI_UNAVAILABLE`

### Requirement: 多轮对话

系统 SHALL 在同一浏览器会话内维持多轮对话上下文，使追问获得连贯回答。

#### Scenario: 追问引用上文

- **WHEN** 用户在已有对话后发送依赖上文的追问（如「那交通呢」）
- **THEN** 回答基于该会话的对话历史生成

#### Scenario: 清空对话

- **WHEN** 用户执行清空对话操作
- **THEN** 会话历史被重置，后续回答不再引用之前的上下文

### Requirement: 站内内容对齐

系统 SHALL 将站内已收录城市的「内容索引」注入回答上下文,使 AI 推荐与站内内容一致。内容索引 SHALL 仅包含全部已收录城市的双语名称与其景点的双语名称,不包含城市简介、景点描述等长文本,以控制单次问答的 token 消耗。

#### Scenario: 推荐站内内容

- **WHEN** 用户询问某已收录城市的推荐
- **THEN** AI 推荐以该站收录的景点为准,不推荐站内不存在的内容

#### Scenario: 索引仅含名称

- **WHEN** 系统构建回答上下文
- **THEN** 内容索引中的每个城市仅携带双语城市名与双语景点名列表,不含简介与描述长文本

### Requirement: 相关攻略跳转卡片

系统 SHALL 在回答文本命中站内城市或景点时渲染跳转卡片，引导进入攻略页。

#### Scenario: 命中渲染卡片

- **WHEN** AI 回答文本提及站内已收录城市或景点（经确定性匹配命中）
- **THEN** 消息下方渲染「相关攻略」卡片区，城市卡链接至 `/guides/{slug}`，景点卡链接至 `/guides/{citySlug}#attraction-{id}`
- **AND** 回答未命中时不渲染卡片区

### Requirement: 问答限流

系统 SHALL 限制每日问答次数：游客每 IP 每日 20 次，登录用户每日 100 次。

#### Scenario: 游客超限

- **WHEN** 游客当日问答次数超过 20 次
- **THEN** 返回 429 与统一错误体，code 为 `RATE_LIMITED`

#### Scenario: 登录用户配额

- **WHEN** 登录用户当日问答次数未超过 100 次
- **THEN** 正常回答；超过 100 次后返回 429 与统一错误体，code 为 `RATE_LIMITED`

### Requirement: 超时与降级

系统 SHALL 在供应商响应超时时终止请求并返回可识别的错误，前端提供友好提示。

#### Scenario: 响应超时

- **WHEN** LLM 供应商在 60 秒内未完成响应
- **THEN** 请求终止并返回 504 与统一错误体，code 为 `AI_TIMEOUT`
- **AND** 前端展示友好错误提示与重试入口

### Requirement: 问答成本可观测

系统 SHALL 在每次问答请求的服务端日志中记录 token 消耗估算(输入与输出),便于观察与管控供应商成本。

#### Scenario: 记录成本估算

- **WHEN** 一次问答请求完成(无论成功或供应商错误)
- **THEN** 服务端日志包含该次请求的输入与输出 token 估算值
- **AND** 日志不含用户消息正文等敏感内容

