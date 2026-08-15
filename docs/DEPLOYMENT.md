# WanderChina 部署与运维指南

## 环境要求

- JDK 21+、Maven 3.9+、Node.js 20+、本地 MySQL 8.x(库名 `wanderchina`)

## 必需环境变量

| 变量 | 说明 | 示例 |
|---|---|---|
| `DEEPSEEK_API_KEY` | AI 问答供应商密钥(必填,后端启动日志无 key 缺失告警即生效) | `sk-xxx` |
| `DB_USERNAME` | MySQL 用户名(可选,默认 root) | `root` |
| `DB_PASSWORD` | MySQL 密码(可选,默认空) | `your-password` |
| `API_BASE_URL` | 前端服务端直连后端地址(可选,默认 http://localhost:8080;部署时设为后端公网地址) | `https://api.example.com` |
| `SITE_URL` | 站点公网地址,用于 sitemap 与 JSON-LD(可选,默认 http://localhost:3000) | `https://www.example.com` |
| `ALLOWED_ORIGINS` | CSRF 白名单(逗号分隔,生产必填:设为公网域名,如 `https://www.example.com`;默认 localhost) | `https://www.example.com` |
| `SESSION_COOKIE_SECURE` | 生产 HTTPS 环境必设为 `true`(Cookie secure 属性;dev http 保持 false) | `true` |

## 启动顺序

1. 启动本地 MySQL(确保存在 `wanderchina` 库)
2. 后端:`cd server && mvn spring-boot:run`(8080 端口)
3. 前端:`cd web && npm run dev`(3000 端口,dev 环境经 rewrites 代理 `/api/*` 与 `/uploads/*`)

## 内容修改指引(无需改代码)

- 景点帖子:`server/src/main/resources/content/cities/<城市>/posts/<景点id>.md`,改完**重启后端**即生效;每篇必须含 sources(来源)且双语字段完整,否则后端启动失败(有意为之的 fail-fast 校验)
- 景点元数据(名称/简介/图片):`server/src/main/resources/content/cities/<城市>.json`,每城必须恰 10 个景点
- 城市列表顺序与 slug:首页城市网格与 sitemap 均以 `web/src/lib/cities.ts` 的 `MVP_CITIES` 为准

## 测试

- 后端:`cd server && mvn test`(70 个测试)
- 前端:`cd web && npm test`(44 个测试)+ `npm run build`

## 常见问题

- 后端启动失败「帖子文件校验失败」→ 检查对应帖子文件的 sources 与双语分节是否完整
- 后端启动失败「景点数量必须为 10」→ 检查对应城市 JSON 的景点数组
- 前端页面显示「内容暂不可用」→ 后端未启动或 `API_BASE_URL` 指向错误
- AI 问答 429 → 游客每 IP 每日 20 次限额,登录用户每日 100 次
