# Proposal: 社区中英互译(community-translation)

## Why

社区帖子与评论由用户以原语言发布,海外用户为主的定位下,中英用户会互相读不懂对方内容。本变更在内容发布时自动生成译文(标题+正文+评论),双语内容随详情返回,详情页按当前语言优先展示译文并支持原文/译文切换,消除社区语言壁垒。

## What Changes

- **发布时自动翻译**:帖子审核通过后自动检测原文语言(字符启发式,零成本)并翻译为另一种语言(标题+正文一次调用);评论同样处理;翻译失败不阻断发布(降级为无译文,内容照常可见)
- **详情双语返回**:帖子详情响应新增 `translatedTitle`/`translatedContent`(可空);评论响应新增 `translatedContent`(可空)
- **前端切换**:详情页按当前语言优先显示对应语言版本,提供「查看原文/查看译文」切换按钮
- 边界:不翻译标签;列表页仅展示原文;不做评论逐条独立翻译调用之外的批量策略

## Capabilities

### Modified Capabilities

- `community-ugc`: 发帖与评论新增发布时自动翻译;详情与评论响应新增译文字段;详情页新增双语展示与切换

## Impact

- 后端 `server/`:
  - `CommunityPost` 新增 `translatedTitle`/`translatedContent`;`Comment` 新增 `translatedContent`
  - 新增 `TranslationService`(语言检测 + DeepSeek 翻译,复用 LLMClient 非流式;失败返回 null 降级)
  - `CommunityService` 发帖/评论流程追加翻译步骤(失败降级);DTO 扩展
- 前端 `web/`:
  - 类型扩展;`PostDetailView` 双语优先展示 + 原文/译文切换;i18n 新增切换文案
- 无对外 API 破坏性变更(字段为增量)
