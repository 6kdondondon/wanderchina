# ai-chat Specification (Delta)

## MODIFIED Requirements

### Requirement: 站内内容对齐

系统 SHALL 将站内已收录城市的「内容索引」注入回答上下文,使 AI 推荐与站内内容一致。内容索引 SHALL 仅包含全部已收录城市的双语名称与其景点的双语名称,不包含城市简介、景点描述等长文本,以控制单次问答的 token 消耗。

#### Scenario: 推荐站内内容

- **WHEN** 用户询问某已收录城市的推荐
- **THEN** AI 推荐以该站收录的景点为准,不推荐站内不存在的内容

#### Scenario: 索引仅含名称

- **WHEN** 系统构建回答上下文
- **THEN** 内容索引中的每个城市仅携带双语城市名与双语景点名列表,不含简介与描述长文本

## ADDED Requirements

### Requirement: 问答成本可观测

系统 SHALL 在每次问答请求的服务端日志中记录 token 消耗估算(输入与输出),便于观察与管控供应商成本。

#### Scenario: 记录成本估算

- **WHEN** 一次问答请求完成(无论成功或供应商错误)
- **THEN** 服务端日志包含该次请求的输入与输出 token 估算值
- **AND** 日志不含用户消息正文等敏感内容
