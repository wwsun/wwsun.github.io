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

这篇笔记把这次跑通的做法、具体命令和踩过的坑整理成一份可复用的操作手册。

## 为什么这样分工：Antigravity 做规划，Orca 派发多个 worker 做实现

把规划和编码混在同一个长对话里，很容易遇到两个问题：需求讨论和实现细节互相挤占上下文，多个模块也没法并行推进。

**我更倾向于把“想清楚做什么”和“动手写出来”拆开，让两个工具各自承担最顺手的环节：**

- **Antigravity 负责规划与收口**：读需求文档和设计图，和人对齐取舍，产出可执行 Spec（`SPEC.md`、`shared-types.ts`、`openapi.yaml`）并按目录切分任务书。所有分支完工后，再由它按顺序合入并做跨边界联调。
- **Orca 负责派发多 worker 并行实现**：基于同一份契约基线开出多个独立的 Git 子 Worktree，同时派发多个 Codex（或 Claude Code）worker 各自编码、自测和提交。编排期间可以在统一界面里查看各路终端的进展，完工后再回收回执。

这样做还有一个直接收益：规划阶段和实现阶段可以按需选用不同模型。规划和架构拆解留在 Antigravity 主线程；具体编码交给 Orca 派发的 Codex worker 并行跑（本次 4 个 worker 全部用 `deepseek-flash`），吞吐和成本都更好控制。这种思路也和 [[orchestrating-multiple-agents]]、[[team-spec-driven-development]] 一致：先把接口和验收标准定死，再把实现扇出到独立工作区。

## 第一步：不要从空仓库扇出，先单线落好 Phase 0 公共底座

最容易踩的第一个坑，是拿到空仓库后直接开 4 个分支并行。一旦这么做，每个分支都会各自初始化 `package.json`、`pnpm-lock.yaml`、`tsconfig.json`、共享类型和路由入口，合并时会冒出大量无意义的冲突。

更稳的做法是先在 `master` 上单线完成 Phase 0 公共底座，验证通过并提交后，再把这一次提交作为所有并行 Worktree 的共同基线。

底座阶段需要一次做完四件事：

1. **锁死依赖与构建白名单**：把后续所有分支会用到的依赖一次性装进 `pnpm-lock.yaml`，并行分支原则上不再改动锁文件。如果用 pnpm 12，记得在 `pnpm-workspace.yaml` 里显式配置 `allowBuilds`（例如 `esbuild`、`@tailwindcss/oxide`），避免子 Worktree 执行 `pnpm install` 时因 `ERR_PNPM_IGNORED_BUILDS` 报错退出。
2. **先落可执行 Spec 与共享契约**：我们落盘了三份契约文件：行为与状态转移规格 `SPEC.md`、Zod Schema 与 Socket.IO 事件定义 `shared-types.ts`，以及包含 9 个端点与 39 个 Schema 的 `openapi.yaml`。接着把 `shared-types.ts` 拆进 `@kami/shared` 包，连同核心纯函数引擎和单元测试一起提交。
3. **提前固定跨分支接缝**：在前端路由文件 `apps/web/src/app/routes.tsx` 里固定好所有页面的路由导入入口，在 `apps/web/src/features/rtc/index.ts` 里写好 `useRtcCall` 的入参、返回签名和占位实现。这样玩家端分支和 WebRTC 分支各自开发时，不用碰路由文件，也能直接按同一份类型签名对接。
4. **底座先过全量校验**：在扇出分支前，确保 `pnpm typecheck`、`pnpm test` 和 `pnpm build` 在 `master` 上全部通过，再提交为干净基线。

> [!tip]
> Phase 0 公共底座是规划进入并行实现前的最小基线。骨架很薄时，可以直接在 Antigravity 规划收尾时顺手落完提交；如果底座代码量较大，也可以先让 Orca 派 1 个单线 worker 落完底座并合入 `master`，再扇出后续并行 worker。另外，纯静态资源分支（例如只往 `public/assets/` 输出图片）不依赖代码骨架，可以和 Phase 0 同步启动。

## 第二步：按目录独占边界切分分支与任务书

**切分并行任务时，要按文件目录划清边界，不要按模糊的功能词分工。** 只要任意两个分支的可写目录没有交集，合并冲突的概率就能压到接近零。

这次我们在 `master` 底座之上切了 4 条子分支：

| Worktree 分支              | 独占可写目录                                                  | 交付物与体量                                                               |
| -------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `feat-assets-crea`         | `apps/web/public/assets/`                                     | 33 张优化 `.webp` 视觉素材（23 张 P0 + 10 张 P1）                          |
| `feat-server-realtime-ai`  | `apps/server/src/{routes,realtime,bot}/`、`apps/server/test/` | 房间状态机、模拟玩家、LLM SSE 流式代理、6 套集成测试（13 文件，+2,625 行） |
| `feat-web-dm-director-rtc` | `apps/web/src/{dm,director,features/rtc}/`                    | DM 6 个页面、导演台、观战台、`useRtcCall` 完整实现（18 文件，+4,646 行）   |
| `feat-web-player`          | `apps/web/src/{player,features/chat,features/play}/`          | 玩家端 8 个页面、SSE 聊天、剧本播放器（33 文件，+5,725 行）                |

每条分支的任务书单独写成一个 Markdown 文件，启动时用 `--spec-file` 传入，省去命令行引号转义的麻烦。一份能让 worker 一次跑通的任务书，至少写清四块内容：

- **必读上下文**：列出具体文件路径（`docs/spec/SPEC.md`、`docs/spec/openapi.yaml`、设计示意图路径等），减少 worker 盲搜。
- **写入红线**：写清允许改动哪些目录，同时明确禁止改动 `packages/shared/`、根 `package.json`、`pnpm-lock.yaml` 和 `routes.tsx`。
- **环境准备**：如果仓库在 Orca 里没配自动 setup 脚本，任务书开头必须写明先跑 `pnpm install && pnpm --filter @kami/shared build`。
- **交付与验收命令**：要求 worker 完工前跑通指定包的 `typecheck`、`test`、`build`，并在当前 Worktree 分支提交干净后再汇报。

## 第三步：从 Antigravity 编排 Orca 的实操细节与踩坑

从 Antigravity 调起 Orca Orchestration 时，有四个和运行环境直接相关的细节，提前处理好能省掉不少折腾。

### 1. 显式定位 `orca` 可执行文件

Antigravity 启动的 shell 不是 Orca 内置终端，默认 `PATH` 里通常找不到 `orca`。在 macOS 上可以直接使用应用包内的固定路径：

```bash
ORCA="/Applications/Orca.app/Contents/Resources/bin/orca"
```

先用 `"$ORCA" status --json` 和 `"$ORCA" project setups --environment local --json` 确认本地 Orca 已就绪，且目标仓库已注册。脚本里不要随意调用 `orca open`，否则会把 Orca 窗口抢到前台。

### 2. 为外部协调器建一个专用终端邮箱

在非 Orca 终端里直接运行 `orca orchestration run-create`，会收到 `no_active_sender_terminal` 报错。原因是 Orca 编排需要绑定一个终端 handle 作为协调器的收件箱。

> [!warning]
> 不要借用用户正在使用的其他终端 handle 作为 `--from`，否则会把编排回执和状态消息混进那个终端的邮箱。

稳妥的做法是在目标仓库的 `master` Worktree 下建一个专用协调终端，再用它的 handle 创建一次 Run，把 4 个 worker 全部归到同一个 Run 下：

```bash
# 1. 创建专用协调终端，拿到 handle（例如 term_xxx）
"$ORCA" terminal create \
  --environment local \
  --worktree path:/path/to/repo \
  --title "Coordinator (Phase 1)" \
  --keep-open \
  --json

# 2. 创建本次并行编排的 Run，拿到 runId（例如 run_xxx）
"$ORCA" orchestration run-create \
  --environment local \
  --from "$COORD_HANDLE" \
  --objective "Phase 1 parallel development" \
  --json
```

### 3. 在同一条命令中并发启动，避免串行等待

每次 `worker-start` 等待目标 Agent 就绪大约需要 10 秒。如果通过多轮工具调用逐个启动，4 个 worker 会变成串行排队。可以把多条 `worker-start` 放到同一条 shell 命令里后台并发，各自把输出写进临时文件，最后统一 `wait`：

```bash
d=$(mktemp -d)
"$ORCA" orchestration worker-start --environment local --from "$COORD_HANDLE" --run "$RUN_ID" \
  --spec-file "$SPEC_DIR/w1.md" --worktree new-child --base-branch master --name feat-assets-crea \
  --keep-open --agent codex --model deepseek-flash --effort max --json >"$d/w1.out" 2>"$d/w1.err" & p1=$!
"$ORCA" orchestration worker-start --environment local --from "$COORD_HANDLE" --run "$RUN_ID" \
  --spec-file "$SPEC_DIR/w2.md" --worktree new-child --base-branch master --name feat-server-realtime-ai \
  --keep-open --agent codex --model deepseek-flash --effort max --json >"$d/w2.out" 2>"$d/w2.err" & p2=$!
# 其余 worker 同理，建议单批控制在 4 个以内

for p in "$p1" "$p2"; do wait "$p" || echo "exit $?"; done
for f in "$d"/*; do echo "=== $f ==="; cat "$f"; done
```

这次 4 个 Codex worker 并发启动，总耗时 18 秒全部返回 `state: "ready"`。

### 4. 配好 Setup Hook 与 `--keep-open`

- **Worktree 依赖安装**：参考 [[claude-code-worktrees]] 的经验，Git Worktree 不会共享 `node_modules`。建议在 Orca 的仓库设置中把 `hookSettings.scripts.setup` 配成 `pnpm install`（或对应包管理器的安装命令），省去每个 worker 重复摸索。
- **保留窗口便于人工观察**：从外部会话（如 Antigravity）调起 Orca 时，worker 完工会把 `worker_done` 写入 `run:<runId>` 邮箱，但不会自动唤醒 Antigravity 对话。启动时加上 `--keep-open`，就能在 Orca 界面里直接看 4 个窗口的实时输出；等全部完成后，再让 Antigravity 用下面这条命令一次性拉回 4 份回执：

```bash
"$ORCA" orchestration inbox --environment local --terminal "run:$RUN_ID" --limit 20 --json
```

## 第四步：按依赖顺序合并，并专门审查“跨分支接缝”

4 个 worker 全部提交后，不要乱序合并。按被依赖的先后顺序用 `--no-ff` 依次合入 `master`，既方便定位问题，也能保留清晰的分支历史：

1. 静态资源分支（`feat-assets-crea`）
2. 服务端分支（`feat-server-realtime-ai`）
3. 前端基础设施与被消费模块（`feat-web-dm-director-rtc`，包含 `useRtcCall`）
4. 消费上述模块的业务前端（`feat-web-player`）

合并完成后先跑全量 `pnpm typecheck`、`pnpm test` 和 `pnpm build`。**类型检查、单元测试和构建全部通过，只说明各分支内部没问题，不代表跨分支接缝能正常配合。**

这次 4 个分支合入后，所有自动检查一次全绿。但在随后的跨边界审阅和真机/浏览器联调里，还是查出了三类问题：

- **跨分支生命周期假设错位**：DM 端分支在第一次离开对戏页时会关闭自己的 `RTCPeerConnection`。玩家端分支却把 `useRtcCall` 的 `prewarm` 绑在了全阶段，也没有过滤纯 AI 模式和预录模式。结果纯 AI 场仍会申请麦克风权限，二次返场也因为玩家端留着旧连接而异常。把玩家端建连条件收敛到 `mode === 'live' && liveMode === 'camera' && (phase === 'waitingDM' || phase === 'live')` 后，两个问题一并解决。
- **新增清理方法未挂进共享底座**：服务端分支在 `RoomManager` 里新增了 `dispose()` 来清理定时器。因为受“不改底座文件”的约束，它没动 `apps/server/src/app.ts`，最后由协调线程在合并后补上 `onClose` 钩子才算接通。
- **真实手势与交互故障要靠浏览器跑通才能暴露**：玩家端发现页用 `@use-gesture/react` 时，点击捕获拦住了跳转按钮，上下滑结束时方向归零，导致没法切卡。这类问题在类型检查和接口测试里根本看不出来，后来是在无头 Chrome 端到端验证里查出来，改用原生 Pointer Events 修掉的。

总结下来，合并后的联调检查表至少包含三步：

1. **接缝代码复核**：专门检查跨分支调用的 Hook、共享状态机字段和底座里的生命周期钩子。
2. **生产单进程冒烟**：启动编译后的真实服务端来托管构建产物，用脚本跑完核心 HTTP + WebSocket 完整链路，验证 SPA 回落、静态资源和异常降级。
3. **浏览器与真机验证**：跑一遍真实交互和媒体权限链路，并明确区分“模拟设备通过”与“真实物理设备 + 现场网络通过”的边界。

## 适用边界与当前局限

这套工作流不是所有任务都划算，用之前要看清三个边界：

- **只适合可按目录清晰拆解的任务**：如果改动高度集中在同一批核心文件上，开多个 Worktree 只会把时间花在解冲突上，不如单线程推进。
- **跨工具唤醒目前依赖人工衔接**：在 Antigravity 里编排 Orca，worker 结束后不会像 Orca 原生协调会话那样自动唤醒父对话。目前需要你在 Orca 界面确认全部完成，再回到 Antigravity 说一声“合并并联调”。
- **环境隔离带来额外准备工作**：每个 Worktree 都需要独立安装依赖并配置本地密钥（可以通过 `KAMI_CONFIG=/绝对路径/app.config.local.json` 指向同一份本机配置，避免到处复制密钥）。

现阶段，**用 Antigravity 做规划、定契约与最终联调，用 Orca 派发多个隔离 worker 并行实现**，是我在中型全栈项目里最顺手的分工方式。后续如果 Orca 的仓库级 setup hook 模板和跨客户端通知进一步完善，规划与派发之间的人工衔接成本还能再降一截。
