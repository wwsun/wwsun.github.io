---
title: "Ramp Inspect：后台 Coding Agent 的工程栈"
tags:
  - ai-coding-agent
  - agentic-ai
  - architecture
  - sandbox
description: Ramp 如何用预热 Sandbox、Session API 和多个客户端，把 Coding Agent 做成可并发、可协作的远程开发服务。
source: https://builders.ramp.com/post/why-we-built-our-background-agent
---

> [!note] 一句话概念
> Ramp 的 Inspect 把 Coding Agent 当成一台云端开发机，而不是本地 IDE 里的聊天框：任务在预热好的 sandbox 里执行，Session 状态留在云端，Slack、Web、Chrome 和 PR 只是入口。可对比 [[spotify-background-coding-agent]] 的平台内嵌路径，并参考 [[anatomy-of-coding-agent-harness]] 与 [[opencode]]。

## 它解决什么问题

本地 Coding Agent 的成本不只在 token。每开一个任务都要 clone、装依赖、把服务跑起来；想并行几路，就会被 worktree、CPU 和本地环境卡住。更麻烦的是，agent 看不到 CI、feature flag、Sentry、Datadog 和真实页面，代码写完也很难证明它真能跑。

Ramp 把这些东西收进统一的云端环境，让 agent 和人使用同一套仓库、工具与验证链路。文章发布时，前后端已合并 PR 中约 30% 由 Inspect 生成。

## 它的核心机制是什么

```mermaid
flowchart LR
    A["Slack / Web / Chrome / PR"] --> B["Session API<br/>Durable Objects + SQLite"]
    B --> C["预热 Sandbox<br/>Modal snapshot"]
    C --> D["OpenCode Agent"]
    D --> E["测试 / Telemetry / Preview / PR"]
    E --> B
```

- **Sandbox 提前把脏活做完**：每个仓库维护开发镜像，每 30 分钟构建一次并保存 snapshot。新 Session 直接从 snapshot 启动，再同步最多 30 分钟的增量；用户开始输入时就可以预热，agent 能先读文件，但必须在同步完成后才能写。
- **Session 是独立的状态单元**：每个 Session 有自己的 Durable Object 和 SQLite，实时把 agent 输出推给多个客户端。Session 不绑定单一作者，多人可以同时加入；创建 PR 使用用户自己的 GitHub token，避免应用身份替用户提交后被本人审批。
- **Agent 和客户端解耦**：OpenCode 以 server 为核心，TUI、Web 和自定义客户端都接同一套 SDK。Slack 先用小模型根据频道、线程和消息分类仓库，Web 再补 VS Code、截图和实时预览。

这套结构真正贵的不是模型调用，而是仓库镜像、snapshot、预热池和各类内部系统集成。换来的是任务启动不依赖工程师电脑，多个 Session 可以并行，换模型或换客户端也不用重做执行环境。

## 它在什么场景下不适用

- **小仓库和低频任务**：镜像构建、snapshot、预热池和集成维护都是固定成本。如果 clone、install 只要几十秒，直接用本地 agent 或普通 CI 更省事。
- **开发环境无法稳定重建**：Sandbox 的价值建立在“镜像能跑、依赖能装、服务能起”上。环境本身依赖手工步骤或生产内网时，先补自动化，否则 agent 只会在坏环境里更快地产生更多错误。
- **没有身份、审查和质量数据**：多人 Session 需要作者归属、GitHub 权限和 PR webhook；否则容易绕过审查。文章给的是采用率，没有给缺陷率或回滚率，30% 的 PR 占比只能说明有人用，不能单独证明产出质量。
