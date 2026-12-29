# Dashboard 前端模板

项目管理风格的后台模板。现阶段只做前端，用模拟接口跑通流程，以后对接真实后端。

## 1. 技术选型

| 类别       | 选择                                                         |
| ---------- | ------------------------------------------------------------ |
| 框架       | Next.js 16（App Router）+ TypeScript                         |
| 组件       | shadcn/ui（Base UI，Nova 预设，Lucide，Geist）+ Tailwind CSS |
| 动画       | Animate UI + Motion                                          |
| 图表       | shadcn Chart（Recharts）                                     |
| 请求与缓存 | TanStack Query                                               |
| 表单与校验 | React Hook Form + Zod                                        |
| 主题       | next-themes                                                  |
| 环境       | Node.js 24 LTS、pnpm                                         |

## 2. 设计参考

参考 Kivo 项目管理模板的布局和信息组织方式。配色、品牌、文案、图片和代码自己做。

- **整体框架**：左侧分组导航（带未读数、底部用户信息），顶部栏（面包屑、全局搜索、成员头像）。
- **首页**：问候语和快捷操作 → 指标卡片（带环比）→ 进度图表 → 待办和日程 → 项目表格。
- **风格**：紧凑卡片网格，细边框，少阴影，用颜色区分状态（正常、有风险、偏离）。
- **主题**：深色和浅色都支持。中性底色加一个强调色。
- **响应式**：手机端侧边栏收起为抽屉，卡片改单列，表格横向滚动。

## 3. 功能范围

### 第一期：模板基础

| 页面        | 内容                                               |
| ----------- | -------------------------------------------------- |
| `/login`    | 登录                                               |
| `/`         | 指标卡片、进度环图、工时折线图、我的待办、项目表格 |
| `/users`    | 搜索、分页、增删改查（其他模块的样板）             |
| `/settings` | 个人资料、主题                                     |

通用能力：路由保护、全局搜索（Ctrl/⌘ + K），加载、错误、空数据状态。

### 第二期：按需扩展

收件箱、项目详情、任务列表、看板、时间线、日历、团队。时间线和看板工作量较大，单独排期。

## 4. 登录与模拟后端

- 使用 Cookie Session：`HttpOnly`、`SameSite=Lax`，生产环境加 `Secure`。
- `proxy.ts` 只做页面跳转，权限校验和 CSRF 防护由后端负责。
- 兜底路由 `app/api/backend/[...path]/route.ts` 提供假数据，重启后还原。
- 配置 `BACKEND_URL` 后，`next.config.ts` 把请求转发到真实后端。修改后需重启，生产环境需重新构建。

## 5. 接口约定

前缀 `/api/backend`，JSON 格式。

| 方法   | 路径                               | 成功状态码 |
| ------ | ---------------------------------- | ---------- |
| POST   | `/auth/login`、`/auth/logout`      | 204        |
| GET    | `/auth/me`                         | 200        |
| GET    | `/dashboard/summary`（指标和图表） | 200        |
| GET    | `/tasks/mine`                      | 200        |
| GET    | `/projects`                        | 200        |
| GET    | `/users?page=1&pageSize=10&q=`     | 200        |
| POST   | `/users`                           | 201        |
| PUT    | `/users/{id}`                      | 200        |
| DELETE | `/users/{id}`                      | 204        |

分页响应：`{ "items": [], "page": 1, "pageSize": 10, "total": 0 }`

错误响应：`{ "code": "VALIDATION_ERROR", "message": "提交的内容有误", "fields": {} }`

项目字段：`id`、`name`、`lead`、`progress`（0–100）、`health`（`on_track` / `at_risk` / `off_track`）、`targetDate`。

## 6. 目录结构

```
src/
├── app/
│   ├── (auth)/login/
│   ├── (dashboard)/        # 首页、users、settings
│   ├── api/backend/[...path]/
│   └── providers.tsx
├── features/               # auth、dashboard、projects、users
│   └── <模块>/             # api.ts、schema.ts、queries.ts、components/
├── components/{ui,layout,shared}/
├── lib/
├── config/nav.ts
└── proxy.ts
```

## 7. 开发规范

- `app/` 只做路由和页面组装，业务代码放 `features/`。
- 默认 Server Component，交互部分才加 `"use client"`。
- 组件不直接 `fetch`，接口数据用 Zod 校验。
- 颜色用主题变量，不写死色值。
- 提交前通过 ESLint、Prettier、`tsc --noEmit`。

## 8. 实施步骤

1. 初始化项目、shadcn/ui 和 Animate UI
2. 定主题变量和整体布局
3. 写请求层和假接口
4. 登录和路由保护
5. 首页
6. 用户管理
7. 检查手机端和深色模式
