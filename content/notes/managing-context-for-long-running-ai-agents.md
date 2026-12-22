---
title: 长周期 Agent 的上下文分层
date: 2026-12-10
tags:
  - agent
  - context-engineering
  - agent-sdk
description: 用 session state、artifacts 与 compaction 分别保存任务约束、大体积工具结果和早期会话，降低长周期 Agent 的上下文成本
source: https://www.freecodecamp.org/news/how-to-manage-context-for-long-running-ai-agents/
---

> [!note] 一句话概念
> 长跑 Agent 要把上下文按“值不值得每轮重发”分层：任务规则放 `session state`，大材料放 `artifacts`，旧对话交给 `compaction`，每次请求只拼当前要用的部分。它属于 [[anatomy-of-coding-agent-harness]] 里的 Harness 调度问题，也直接对应 [[context-tax-and-compaction-timing]] 的成本压力。

## 它解决什么问题

Agent 做同一个任务越久，消息、工具结果和中间判断就越多。每轮全量重发会烧 Token、挤占上下文窗口；只靠摘要又容易丢掉排除原因和硬约束。原文用一个 bug triage Agent，把长期规则、原始证据和旧对话拆成三种存储。

## 它的核心机制是什么

![信息图：session state 每轮注入任务约束，artifacts 按需加载完整证据，compaction 将旧会话摘要化并保留近期事件，三者共同装配下一次模型请求](../assets/managing-context-for-long-running-ai-agents-infographic.png)

- **Session state（任务契约）**：保存版本前缀、平台、字数上限等要求，由指令模板每轮注入。任务变更时整体改写，未修改的字段保持不变。
- **Artifacts（外部证据）**：完整报告和日志单独存文件，工具只返回摘要与文件名。Agent 需要证据时再加载全文，避免大块日志永久占住会话历史。
- **Compaction（会话压缩）**：`token_threshold` 触发旧事件摘要化，`event_retention_size` 保留最近事件原文。摘要本身也消耗模型调用，并会丢掉部分细节。

原文的单次示例把三种方式一起开启后，最后一轮请求最大 prompt 为 5,314 Token，baseline 为 7,484 Token；数值会随模型输出和工具调用变化。

## 它在什么场景下不适用

- **几轮内结束的小任务**：维护状态、加载工件和调用摘要模型会增加复杂度，直接发送完整历史更省事。
- **把 summary 当成唯一事实源**：压缩会漏掉排除原因，后续请求仍会重查已排除的问题。关键要求留在 state，并在答案后校验。
- **直接使用内存服务**：原文的 `InMemorySessionService` 和 `InMemoryArtifactService` 会在进程退出后丢数据，生产环境要接数据库、对象存储和审计日志。
