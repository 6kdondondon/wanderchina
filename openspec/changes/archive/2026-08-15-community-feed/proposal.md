# Proposal: 社区一期 —— 景点故事聚合页(community-feed)

## Why

首页「旅游社区」入口当前导向「即将上线」占位页,是用户漏斗的死胡同。在 UGC 社区(发帖/评论)开发之前,先把 `/community` 落地为「景点故事聚合页」:将全站 80 篇双语攻略帖以内容流形式呈现,作为社区的第一版,打通首页入口并承接帖页浏览。

## What Changes

- `/community` 占位页替换为聚合页:服务端聚合 8 城 80 篇帖子,卡片展示封面、城市、景点双语名与导语摘要,点击进入帖页
- 新增 `CommunityFeed` 展示组件与双语词典 `community` 板块;后端不可用时双语降级 + 重试
- 不改后端 API(复用 `GET /api/cities/{slug}` 的景点与 `post.lead`)

## Capabilities

### New Capabilities

- `community-feed`: 社区聚合页——80 篇景点帖内容流、双语展示、帖页跳转、失败降级与响应式布局

## Impact

- 前端 `web/`:新增 `components/community/community-feed.tsx` 与测试;重写 `app/community/page.tsx`;i18n 词典新增 `community` 板块
- 后端:无改动
