---
title: Antigravity + Orca 多分支并行开发最佳实践
date: 2026-12-22
tags:
  - ai-coding
  - workflow
  - agent
  - git
description: 结合一次全栈 Demo 的从零交付过程，总结“Antigravity 做规划，Orca 派发多个 worker 做实现”的多分支并行开发实践，涵盖契约先行、公共底座、任务拆解、Orca 编排踩坑与跨边界联调。
---

最近在做一个全栈互动 H5 Demo，工期不到一周。项目同时包含前端双端页面（玩家端、陪玩端、导演台）、Fastify + Socket.IO 服务端、WebRTC 音视频、大模型流式对话，还有 30 多张 AI 生成的视觉素材。单线程让一个 Agent 顺着写，上下文很快会塞满，串行工作耗时难以控制。

这次我尝试将流程拆成两段：**Antigravity 做规划，Orca 派发多个 worker 做实现**。先在 [[google-antigravity|Antigravity]] 里完成需求拆解、可执行 Spec 和共享契约，再通过 Orca 开出 4 个独立的 Git Worktree，派发 4 个 Codex worker 并行编码和出图。最终 4 个分支共 97 个文件、1.3 万余行代码和 33 张素材零冲突合回 `master`，合并后类型检查、35 个测试和生产构建一次通过。

这篇笔记主要总结这次跑通的过程、分工和坑点。

## 为什么这样分工：Antigravity 做规划，Orca 派发多个 worker 做实现

把规划和编码混在同一个长对话里，很容易遇到两个问题：需求讨论和实现细节互相挤占上下文，多个模块也没法并行推进。传统上靠多人分工推进并行开发，现在可以直接让 Orca 派发多个 worker 并行编码。

**我倾向于把“想清楚做什么”和“动手写出来”拆开，让不同的工具各自承担最适合的环节：**

- **Antigravity 负责规划与收口**：读需求文档和设计图，和人对齐取舍，产出可执行 Spec（`SPEC.md`、`shared-types.ts`、`openapi.yaml`）并按目录切分任务书。所有分支完工后，再由它按顺序合入并做跨边界联调。
- **Orca 负责派发多 worker 并行实现**：基于同一份契约基线开出多个独立的 Git 子 Worktree，同时派发多个 Codex（或 Claude Code）worker 各自编码、自测和提交。编排期间可以在统一界面里查看各路终端的进展，完工后再回收回执。

这样做还有一个直接收益：规划阶段和实现阶段可以按需选用不同模型。规划和架构拆解留在 Antigravity 主线程；具体编码交给 Orca 派发的 Codex worker 并行跑（本次 4 个 worker 全部用 `deepseek-flash`），吞吐和成本都更好控制。这种思路也和 [[orchestrating-multiple-agents]]、[[team-spec-driven-development]] 一致：先确定接口和验收标准，再将实现拆到独立工作区。

## 第一步：从相对稳定的公共底座开始

最容易踩的第一个坑，是拿到空仓库后直接开 4 个分支并行。一旦这么做，每个分支都会各自初始化 `package.json`、`pnpm-lock.yaml`、`tsconfig.json`、共享类型和路由入口，合并时会冒出大量无意义的冲突。

推荐的做法是先在 `master` 上单线完成可靠的公共底座，验证通过并提交后，再把这一次提交作为所有并行 Worktree 的共同基线。

公共底座可以交给 Antigravity 在规划收尾时完成，确认下面四件事即可：

1. **锁定依赖与构建白名单**：后续分支会用到的依赖一次性装进 `pnpm-lock.yaml`，并行分支原则上不再改动锁文件。使用 pnpm 12 时，在 `pnpm-workspace.yaml` 里显式配置 `allowBuilds`（例如 `esbuild`、`@tailwindcss/oxide`），避免子 Worktree 执行 `pnpm install` 时因 `ERR_PNPM_IGNORED_BUILDS` 报错退出。
2. **写好可执行 Spec 与共享契约**：先确认三份契约文件，分别是行为与状态转移规格文档 `SPEC.md`、Zod Schema 与 Socket.IO 事件定义 `shared-types.ts`，以及包含 9 个端点与 39 个 Schema 的 `openapi.yaml`。接着把 `shared-types.ts` 拆进 `@kami/shared` 包，连同核心纯函数引擎和单元测试一起提交。
3. **提前固定跨分支接口**：在前端路由文件 `apps/web/src/app/routes.tsx` 里固定好所有页面的路由导入入口，在 `apps/web/src/features/rtc/index.ts` 里写好 `useRtcCall` 的入参、返回签名和占位实现。这样玩家端分支和 WebRTC 分支各自开发时，不用碰路由文件，也能按同一份类型签名对接。
4. **底座先通过全量校验**：拆出并行分支前，确保 `pnpm typecheck`、`pnpm test` 和 `pnpm build` 在 `master` 上全部通过，再提交为干净基线。

> [!tip]
> 公共底座是进入并行实现前的最小基线。骨架很薄时，让 Antigravity 在规划收尾时顺手提交即可；代码量较大时，可以先让 Orca 派 1 个单线 worker 完成底座并合入 `master`，再启动并行 worker。纯静态资源分支（例如只往 `public/assets/` 输出图片）不依赖代码骨架，可以和底座同步开始。

## 第二步：按目录独占边界切分分支与任务书

**切分并行任务时，要按文件目录划清边界，不要按模糊的功能词分工。** 只要任意两个分支的可写目录没有交集，合并冲突的概率就能降到接近零。

这次我们在 `master` 底座之上切了 4 条子分支：

| Worktree 分支              | 独占可写目录                                                  | 交付物与体量                                                               |
| -------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `feat-assets-crea`         | `apps/web/public/assets/`                                     | 33 张优化 `.webp` 视觉素材（23 张 P0 + 10 张 P1）                          |
| `feat-server-realtime-ai`  | `apps/server/src/{routes,realtime,bot}/`、`apps/server/test/` | 房间状态机、模拟玩家、LLM SSE 流式代理、6 套集成测试（13 文件，+2,625 行） |
| `feat-web-dm-director-rtc` | `apps/web/src/{dm,director,features/rtc}/`                    | DM 6 个页面、导演台、观战台、`useRtcCall` 完整实现（18 文件，+4,646 行）   |
| `feat-web-player`          | `apps/web/src/{player,features/chat,features/play}/`          | 玩家端 8 个页面、SSE 聊天、剧本播放器（33 文件，+5,725 行）                |

每条分支的任务书单独写成一个 Markdown 文件，交给 Antigravity 去派发。一份能让 worker 一次跑通的任务书，至少写清四块内容：

- **必读上下文**：列出具体文件路径（`docs/spec/SPEC.md`、`docs/spec/openapi.yaml`、设计示意图路径等），减少 worker 盲搜。
- **写入红线**：写清允许改动哪些目录，同时明确禁止改动 `packages/shared/`、根 `package.json`、`pnpm-lock.yaml` 和 `routes.tsx`。
- **环境准备**：如果仓库在 Orca 里没配自动 setup 脚本，任务书开头必须写明先跑 `pnpm install && pnpm --filter @kami/shared build`。
- **交付与验收命令**：要求 worker 完工前跑通指定包的 `typecheck`、`test`、`build`，并在当前 Worktree 分支提交干净后再汇报。

## 第三步：把任务交给 Antigravity，让它调 Orca 并行实现

Orca CLI 随桌面端一起分发，是 Antigravity 调用 Orca 的入口。macOS 上的命令名是 `orca`；Linux 上因为 GNOME 屏幕阅读器占用了这个名字，命令名改为 `orca-ide`。

准备工作只有两件：

1. 确认 Orca 正在运行，并在 `Settings → General → Orca CLI` 里注册命令行工具。
2. 给 Antigravity 装上 Orca 自带的 CLI skill，让它知道怎么调用这些命令：

```bash
orca skills install --skill orca-cli
```

剩下的步骤交给 Antigravity 执行：定位 `orca`、创建本次编排、并发启动 4 个 Codex worker，最后回收结果。我只需要把 4 份任务书交给它，并说明每个 worker 的分支名、可写目录和验收要求。这次 4 个 worker 并发启动，18 秒后全部就绪。

过程中我需要留意三件事：

- **确认 Orca 已经打开**：如果 Antigravity 报找不到 `orca`，或者目标仓库没有注册，先在 Orca 里检查 CLI 设置和仓库列表。
- **中途去 Orca 界面看进展**：让 Antigravity 启动 worker 时保留窗口，就能在 Orca 里看 4 个窗口的实时输出。从外部发起的 worker 完成后不会自动唤醒 Antigravity 对话；等全部结束再回去发起合并。
- **提前解决 Worktree 的依赖问题**：参考 [[claude-code-worktrees]]，Git Worktree 不共享 `node_modules`。可以在 Orca 仓库设置里把 setup 脚本配成 `pnpm install`；没配的话，就在任务书里写明先执行 `pnpm install && pnpm --filter @kami/shared build`。

## 第四步：按依赖顺序合并，并专门审查“跨分支接口”

4 个 worker 全部提交后，回到 Antigravity，让它按被依赖的先后顺序依次合入 `master`。这样既方便定位问题，也能保留清晰的分支历史：

1. 静态资源分支（`feat-assets-crea`）
2. 服务端分支（`feat-server-realtime-ai`）
3. 前端基础设施与被消费模块（`feat-web-dm-director-rtc`，包含 `useRtcCall`）
4. 消费上述模块的业务前端（`feat-web-player`）

合并完成后，先让 Antigravity 跑全量 `pnpm typecheck`、`pnpm test` 和 `pnpm build`。**类型检查、单元测试和构建全部通过，只说明各分支内部没问题，不代表跨分支之间能正常配合。**

这次 4 个分支合入后，所有自动检查一次全绿。但在随后的跨边界审阅和真机/浏览器联调里，还是查出了三类问题：

- **跨分支生命周期假设错位**：DM 端分支在第一次离开对戏页时会关闭自己的 `RTCPeerConnection`。玩家端分支却把 `useRtcCall` 的 `prewarm` 绑在了全阶段，也没有过滤纯 AI 模式和预录模式。结果纯 AI 场仍会申请麦克风权限，二次返场也因为玩家端留着旧连接而异常。把玩家端建连条件收敛到 `mode === 'live' && liveMode === 'camera' && (phase === 'waitingDM' || phase === 'live')` 后，两个问题一并解决。
- **新增清理方法未挂进共享底座**：服务端分支在 `RoomManager` 里新增了 `dispose()` 来清理定时器。因为受“不改底座文件”的约束，它没动 `apps/server/src/app.ts`，最后由协调线程在合并后补上 `onClose` 钩子才算接通。
- **真实手势与交互故障要靠浏览器跑通才能暴露**：玩家端发现页用 `@use-gesture/react` 时，点击捕获拦住了跳转按钮，上下滑结束时方向归零，导致没法切卡。这类问题在类型检查和接口测试里根本看不出来，后来是在无头 Chrome 端到端验证里查出来，改用原生 Pointer Events 修掉的。

总结下来，合并后的联调检查表至少包含三步：

1. **跨分支接口复核**：专门检查跨分支调用的 Hook、共享状态机字段和底座里的生命周期钩子。
2. **生产单进程冒烟**：启动编译后的真实服务端来托管构建产物，用脚本跑完核心 HTTP + WebSocket 完整链路，验证 SPA 回落、静态资源和异常降级。
3. **浏览器与真机验证**：跑一遍真实交互和媒体权限链路，并明确区分“模拟设备通过”与“真实物理设备 + 现场网络通过”的边界。

## 适用边界与当前局限

这套工作流不是所有任务都适用，用之前要看清三个边界：

- **只适合可按目录清晰拆解的任务**：如果改动高度集中在同一批核心文件上，开多个 Worktree 只会把时间花在解冲突上，不如单线程推进。
- **跨工具唤醒目前依赖人工衔接**：在 Antigravity 里编排 Orca，worker 结束后不会像 Orca 原生协调会话那样自动唤醒父对话。目前需要你在 Orca 界面确认全部完成，再回到 Antigravity 说一声“合并并联调”。
- **环境隔离带来额外准备工作**：每个 Worktree 都需要独立安装依赖并配置本地密钥（可以通过 `KAMI_CONFIG=/绝对路径/app.config.local.json` 指向同一份本机配置，避免到处复制密钥）。

现阶段，**用 Antigravity 做规划、定契约与最终联调，用 Orca 派发多个隔离 worker 并行实现**，是我在中型全栈项目里最顺手的分工方式。后续如果 Orca 的仓库级 setup hook 模板和跨客户端通知进一步完善，规划与派发之间的人工衔接成本还能再降一截。
