# Proposal: 历史帖子译文补译(community-backfill-translation)

## Why

社区中英互译上线前的历史帖子(如「Tagged trip with photo」)发布时没有翻译步骤,永远没有译文。本变更在帖子详情访问时对缺失译文的历史内容懒补译一次并保存,使存量帖子自动获得双语能力,消除「为什么这篇没有翻译」的体验断档。

## What Changes

- `GET /api/community/posts/{id}` 详情访问时,若帖子(或某条评论)译文字段为空且翻译服务可用,自动补译并保存(成功即持久化,之后秒开)
- 补译失败不阻断详情返回(本次返回空译文,冷却期后下次访问再试)
- 冷却保护:同一内容补译失败后 10 分钟内不重试,防止翻译服务故障期间反复无效调用

## Capabilities

### Modified Capabilities

- `community-ugc`: 帖子详情与评论响应新增懒补译行为(存量内容译文字段为空时按需补译)

## Impact

- 后端 `server/`: `CommunityService.postDetail` 增加懒补译逻辑(移除 readOnly 事务);新增内存冷却标记
- 前端:无改动
