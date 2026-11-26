---
title: "WarpBench：用内部真实任务给 Coding Agent 算成本"
tags:
  - llm-benchmark
  - ai-coding-agent
  - benchmark
  - cost-optimization
description: Warp 如何从真实 Agent 历史运行中构建 30 个内部任务，用 sandbox replay 和 LLM 评分驱动模型选择与成本优化。
source: https://www.warp.dev/factories/benchmarks/warpbench
---

> [!note] 一句话概念
> WarpBench 不是又一个公开榜单，而是从团队真实 Agent 运行记录里抽任务、固定当时的代码和 Factory 配置、在 sandbox 里重放，再用质量与成本挑模型的路由依据。可结合 [[agentic-and-efficiency]] 理解公开 benchmark 与内部 benchmark 的分工。

## 它解决什么问题

公开 benchmark 容易被训练数据污染，任务也未必代表自家代码和真实工作流。只看榜单选模型，常见结果是多花钱但质量没涨，或者为了省钱把 merge rate 和任务合规性打下去。

WarpBench 把“模型选择”变成一个可复现实验：同一批真实任务、同一套工具和 harness，只替换模型与关键配置，看谁在自家任务上更便宜、更正确。

## 它的核心机制是什么

```mermaid
flowchart LR
    A["历史 Agent Runs"] --> B["选取 30 个代表任务"]
    B --> C["Git 还原代码<br/>+ Factory 配置"]
    C --> D["Sandbox Replay"]
    D --> E["LLM Judge<br/>质量 / 合规 / 成本"]
    E --> F["Pareto 曲线<br/>默认模型 / Router"]
    F --> A
```

- **任务集来自真实历史**：由 foreman agent 从过往运行中挑出 30 个 S/M/L/XL 任务，覆盖 Go/React 服务端和 Rust 客户端，避免只用人工编造的玩具题。
- **重放时固定环境**：用 Git 恢复当时的代码和 Factory 配置，在 sandbox 中重新启动原环境。agent 定义、skills 和工具因此保持一致，模型差异才可比较。
- **不只看正确率**：内置 scorer 用 LLM-as-judge 评质量、合规、冗长度和自定义维度，再画 correctness 与平均成本的 Pareto 曲线。
- **结果能进生产路由**：首轮测试发现，Grok 4.6 high 在相同质量下成本约减半，于是替换原来的 auto 路由；已完成 PR 成本约从 $80 降到 $30，merge rate 持平，任务合规分从 69% 升到 87%。

一次完整 benchmark 耗时 3 小时 46 分、成本约 $2,130.57，所以 Warp 只在模型或重要配置变化时运行，而不是把 benchmark 当日常 CI。扩展测试后 GPT-5.6 Sol 在 cost/quality 上更好，但文章发布时仍在观察，预计还有约 25% 的改善。

## 它在什么场景下不适用

- **没有足够的历史运行和可重放环境**：任务集、trace、代码快照或 Factory 配置缺失时，重放结果会混入环境差异，不能用来做模型决策。
- **任务量太小、更新太慢**：30 个任务能覆盖主干，但不能代表所有边界。过去任务也会过时，最终仍要用线上 A/B 测试验证 router 是否继续有效。
- **只看 LLM judge 分数**：judge 也有偏好和偏差。没有人工抽查、merge rate、回滚率等真实结果交叉验证时，容易把“会讨好裁判”误当成“工程质量更高”。
