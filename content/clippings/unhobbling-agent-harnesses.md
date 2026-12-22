---
title: 解除智能体编排框架的束缚
date: 2026-12-09
tags:
  - clippings
  - agent
  - context-engineering
  - prompt-engineering
description: Anthropic 总结智能体编排框架中常见的反模式，说明模型能力提升后应删除哪些约束，并用客服台基准测试给出成本与准确率证据
source: https://claude.dev/blog/unhobbling-agent-harnesses/
author: Lance Martin
---

## 解除智能体编排框架的束缚

> **原文**：[Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/) | 作者：Lance Martin | 日期：2026-12-08

## 📝 摘要

Anthropic 的 Lance Martin 总结了智能体编排框架中的常见反模式。模型升级后，过去用于补短板的固定流程、验证仪式、推理脚手架和强制委派会变成额外成本。文章用客服台基准测试逐项测量这些结构对成本和准确率的影响，并给出增删结构的原则。可结合 [[anatomy-of-coding-agent-harness]] 理解框架组成，用 [[coding-agent-verification]] 设计完成检查，再参考 [[controlling-reasoning-effort-in-llms]] 对照努力程度控制。

## 📋 术语表

| 英文                 | 中文           | 说明                                                     |
| -------------------- | -------------- | -------------------------------------------------------- |
| agent harness        | 智能体编排框架 | 管理模型、提示词、工具、资源限制与多智能体协作的外层系统 |
| anti-pattern         | 反模式         | 在旧条件下有效，环境变化后会带来反效果的做法             |
| effort parameter     | 努力程度参数   | 控制模型为任务投入多少计算与推理资源的接口参数           |
| evaluator agent      | 评估智能体     | 检查阶段产物或最终结果是否符合标准的专用智能体           |
| frontier models      | 前沿模型       | 当前能力最强的 AI 模型                                   |
| harness engineering  | 编排框架工程   | 设计提示词、工具、流程和资源信号来塑造智能体行为的实践   |
| interleaved thinking | 交织式思考     | 允许模型在多次工具调用之间穿插推理过程的功能             |
| long-horizon tasks   | 长周期任务     | 需要持续多步执行、跨越较长时间才能完成的任务             |
| sub-agent            | 子智能体       | 在独立上下文中处理子任务的智能体                         |
| system prompt        | 系统提示词     | 注入模型的全局指令，用来说明身份、行为和上下文           |
| token budget         | Token 预算     | 为一次任务或会话预设的 Token 使用上限                    |
| verification ritual  | 验证仪式       | 固定要求模型重复检查的提示词或流程模板                   |

---

## 正文（双语对照）

Common anti-patterns to avoid.

需要避免的常见反模式。

Agent harnesses need to balance _adding structure_ with _getting out of Claude’s way_.

智能体编排框架需要在**增加结构**和**给 Claude 让路**之间取得平衡。

Harness engineering often involves _adding structure_, such as prescriptive instructions, to patch model limitations or fix observed agent failures. But, as Claude gets more capable, it’s important to _get out of Claude’s way_ by removing structure that is no longer helpful (Figure 1).

编排框架工程经常要**增加结构**，例如用规定性指令弥补模型短板，或修复已经观察到的智能体故障。随着 Claude 能力提升，也需要**给 Claude 让路**，删掉不再有帮助的结构（图 1）。

This article identifies several harness anti-patterns that hobble frontier models. We also share two commands, [harness-audit and prompt-audit](https://claude.dev/blog/unhobbling-agent-harnesses/#applying-this-guidance), in the [claude-api skill](https://github.com/anthropics/skills/tree/main/skills/claude-api) to help you find and fix them.

本文列出了几个会束缚前沿模型的编排框架反模式。作者还提供了 [harness-audit 和 prompt-audit](https://claude.dev/blog/unhobbling-agent-harnesses/#applying-this-guidance) 两个命令，它们位于 [claude-api skill](https://github.com/anthropics/skills/tree/main/skills/claude-api) 中，用来发现并修复这些问题。

[Video: The “goldilocks” zone of harness structure changes from model to model.](https://claude.dev/media/ed673d996eff9552dbc1d0c6153c8fd47d3117c597fa7895be4d9cc88924e1a7.mp4) — A conceptual plot of performance against harness structure. A newer model’s curve peaks higher and at less structure than an earlier model’s, so the harness that was just right for the earlier model now over-constrains the newer one.

[视频：编排框架结构的“刚刚好”区间会随模型变化。](https://claude.dev/media/ed673d996eff9552dbc1d0c6153c8fd47d3117c597fa7895be4d9cc88924e1a7.mp4) — 一张展示性能与编排框架结构关系的概念图。新模型的曲线峰值更高，而且达到峰值所需的结构更少。因此，对旧模型恰好合适的编排框架，现在会过度约束新模型。

## 修补 Claude 已经不再存在的缺口

Claude has gotten better at checking its work and longer-horizon tasks, which has turned yesterday’s best practices into today’s anti-patterns. The patches below now often add cost without adding any performance gains.

Claude 在检查自己的工作以及处理长周期任务方面已经更强。过去的最佳实践因此变成了今天的反模式。下面这些补丁现在常常只增加成本，没有带来任何性能收益。

### 验证仪式

Earlier Claude models [would call work completed without checking it](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents). To address this, harnesses added structure in the form of prescriptive instructions like “double-check your work.”

较早的 Claude 模型[会在未检查的情况下把工作标记为完成](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)。为了解决这个问题，编排框架加入了“再次检查你的工作”这类规定性指令，作为额外结构。

More advanced models, starting with the Opus 5 release, began to check their own work without being asked. We now recommend in our documentation to [remove these types of verification ritual instructions](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5#task-scope-and-over-verification).

从 Opus 5 开始，更先进的模型会主动检查自己的工作。Anthropic 现在在文档中建议[删除这类验证仪式指令](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5#task-scope-and-over-verification)。

To demonstrate the negative effects, we used a verification ritual on a toy support-desk benchmark. When we injected a ritual telling Claude Opus 5.5 to look an order up again after any refund or escalation, we saw cost increase \~23% due to unnecessary lookups without any gain in performance (Figure 2).

为了展示负面影响，作者在一个简化版客服台基准测试中加入了验证仪式。要求 Claude Opus 5.5 在处理退款或升级后再次查询订单，结果带来了不必要的查询，成本上升约 23%，性能没有任何提升（图 2）。

![An agent loop in which a double-check line in the prompt adds a repeat order lookup. A bar chart shows cost per ticket rising 23%, from 1.59¢ without the ritual to 1.95¢ with it.](https://claude.dev/media/fbc53c0bfb80918044c8b98c55bfa81508b3c8929aa96e10f5ab575d0bac8a46.png)

_On a support-desk benchmark, a verification ritual telling the agent to look the order up again after any refund or escalation raised cost by \~23% per ticket on average across all 44 tickets._

_在客服台基准测试中，要求智能体在处理退款或升级后再次查询订单，使全部 44 张工单的平均单票成本上升约 23%。_

### 冗余审查步骤

Earlier Claude models were less reliable at long-horizon tasks. This could be mitigated with harnesses that added structure such as prompting Claude to review _intermediate_ actions or work stages to steer its next decision. For example, when building a game maker with Claude Opus 4.5, [we added an evaluator agent](https://www.anthropic.com/engineering/harness-design-long-running-apps) to test the app after each build stage.

较早的 Claude 模型处理长周期任务时不够可靠。当时的编排框架可以加入结构来缓解这个问题，例如要求 Claude 检查**中间**操作或工作阶段，再决定下一步。比如，在使用 Claude Opus 4.5 构建游戏制作器时，[作者增加了一个评估智能体](https://www.anthropic.com/engineering/harness-design-long-running-apps)，在每个构建阶段结束后测试应用。

With Claude Opus 4.6, we moved this evaluator from the intermediate build stages to a single work completion check of the final application. Now you can use harness features, such as [`/goal`](https://code.claude.com/docs/en/goal) in Claude Code and [dynamic workflows](https://platform.claude.com/docs/en/managed-agents/workflow-runs) in Claude Managed Agents (beta), to do those final completion checks.

到了 Claude Opus 4.6，作者把这个评估器从中间构建阶段移到最终应用的完成检查上，只保留一次检查。现在可以使用 Claude Code 的 [`/goal`](https://code.claude.com/docs/en/goal)，以及 Claude Managed Agents（beta）的[动态工作流](https://platform.claude.com/docs/en/managed-agents/workflow-runs)等编排框架功能，执行这些最终完成检查。

On our support-desk benchmark, a reviewer that checks every tool call raised cost per ticket by \~89% and didn’t improve accuracy (Figure 3).

在客服台基准测试中，检查每次工具调用的审查器使单票成本上升约 89%，准确率没有提升（图 3）。

![An agent loop in which a reviewer model checks every tool call before it reaches the tools. A bar chart shows cost per ticket rising 89%, from 1.81¢ without the reviewer to 3.42¢ with it.](https://claude.dev/media/4ffaa369fd941d892651004b70f10d8c18b522f423e166ba43e8d024b20b9266.png)

_On our support-desk benchmark, a reviewer model checking every tool call raised cost \~89% per ticket on average over the baseline harness._

_在客服台基准测试中，检查每次工具调用的审查模型使平均单票成本比基线编排框架上升约 89%。_

### 推理脚手架

Before built-in thinking, Claude could only reason in its visible output. Harnesses added structure that told Claude to think out loud or brainstorm in specific `<brainstorm>` tags. Later, harnesses also could use dedicated [“think” tools](https://www.anthropic.com/engineering/claude-think-tool) to enable thinking between tool calls.

在内置思考功能出现前，Claude 只能在可见输出中推理。编排框架加入了额外结构，要求 Claude 把思考过程写出来，或在指定的 `<brainstorm>` 标签中头脑风暴。后来，编排框架还可以使用专门的[“think”工具](https://www.anthropic.com/engineering/claude-think-tool)，让 Claude 在工具调用之间思考。

Starting with Claude 4 models, [interleaved thinking](https://platform.claude.com/docs/en/build-with-claude/extended-thinking) let Claude reason between tool calls natively, and dedicated think tools became unnecessary in most cases. With [Opus 5.5](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5), instructions that ask Claude to write out its reasoning may even cause a request to be declined.

从 Claude 4 系列开始，[交织式思考](https://platform.claude.com/docs/en/build-with-claude/extended-thinking)让 Claude 原生具备在工具调用之间推理的能力，专门的 think 工具在多数场景下不再必要。到了 [Opus 5.5](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5)，要求 Claude 写出推理过程的指令甚至会导致请求被拒绝。

## 规定 Claude 如何解决问题

Structure can prescribe how Claude solves a problem, but now Claude can often find a better solution on its own (Figure 4).

结构可以规定 Claude 如何解决问题，但现在 Claude 往往能自己找到更好的解法（图 4）。

[Video: Harnesses can constrain Claude by specifying a particular way to solve problems](https://claude.dev/media/be194e02c6999b9f745be927c743ef70c5516f51234b81de6518c56cbce82017.mp4) — An agent loop with a “Fixed steps” box on the tool call. Beside it, a long five-step route and Claude’s shorter two-step path both lead from Start to Done.

[视频：编排框架可以通过指定某种解题方式来约束 Claude](https://claude.dev/media/be194e02c6999b9f745be927c743ef70c5516f51234b81de6518c56cbce82017.mp4) — 一个智能体循环在工具调用上带有“固定步骤”框。旁边有一条五步长路径，以及 Claude 自己找到的两步短路径，两条路径都能从起点到达完成。

### 固定流程指导

Earlier Claude models often needed guidance on how to do a task. Harnesses added this structure in code, such as a [workflow](https://www.anthropic.com/research/building-effective-agents) with a fixed order of steps, or as rules. In our game maker, Claude Opus 4.5 needed [long builds split into sprints](https://www.anthropic.com/engineering/harness-design-long-running-apps) to stay coherent, and Claude Code used rules to prevent mistakes such as deleting files.

较早的 Claude 模型经常需要任务执行指导。编排框架会在代码中加入这类结构，例如步骤顺序固定的[工作流](https://www.anthropic.com/research/building-effective-agents)，或者规则。在游戏制作器项目中，Claude Opus 4.5 需要把[长时间构建拆成多个冲刺](https://www.anthropic.com/engineering/harness-design-long-running-apps)，才能保持工作连贯。Claude Code 也使用规则来防止误删文件等问题。

For models like Claude Opus 5 and Claude Fable 5, Claude Code removed [over 80% of its system prompt](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/), including many fixed rules, with no measurable loss on coding evaluations. The change moved judgment from the prompt to Claude.

对于 Claude Opus 5 和 Claude Fable 5 等模型，Claude Code [删除了超过 80% 的系统提示词](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/)，其中包括许多固定规则，编码评估结果没有可测量的损失。这项变化把判断从提示词移回 Claude。

For example, the old Claude Code system prompt told Claude to avoid comments by default. That rule was decided in advance, so it could be wrong for a codebase with detailed docstrings. The prompt that replaced it told Claude to match the surrounding code’s “comment density, naming, and idiom,” so Claude decided based on the codebase context.

例如，旧版 Claude Code 系统提示词要求 Claude 默认避免添加注释。这条规则提前作出了决定，放到包含详细 docstring 的代码库中就会出错。替换后的提示词要求 Claude 匹配周围代码的“注释密度、命名方式和惯用法”，让 Claude 根据代码库上下文作出判断。

Our formalizations of [Fermat’s Last Theorem](https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/) (FLT) show a similar shift. In our [first formalization](https://www.anthropic.com/research/formalizing-fermats-last-theorem), agents lost track of the project in several early attempts. We added structure by switching to Prove2Me, a platform that organized how agents split and tracked the work. An internal research model roughly comparable to Claude Fable 5.1 then completed the proof. In a [later run](https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/), we replaced Prove2Me with general tools, like git and a SQL database. An early version of Fable 5.2 chose how to coordinate the team (Figure 5). Starting with parts of the earlier proof, the team finished faster and used one-third of the output tokens.

作者对[费马大定理](https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/)（FLT）所做的形式化工作也体现了类似转变。在[第一次形式化](https://www.anthropic.com/research/formalizing-fermats-last-theorem)中，智能体在早期几次尝试里丢失了项目进度。作者换用 Prove2Me 来增加结构，这个平台负责组织智能体如何拆解和跟踪工作。一个能力大致相当于 Claude Fable 5.1 的内部研究模型随后完成了证明。在[后续运行](https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/)中，作者用 git 和 SQL 数据库等通用工具替代 Prove2Me。早期版本的 Fable 5.2 自己选择如何协调团队（图 5）。团队从先前证明的部分内容出发，完成得更快，输出 Token 用量只有原来的三分之一。

[Video: For the formalization of FLT, we gave Claude a database but did not tell Claude how to use it. The lead agent set up tables that the 1,000-agent team wrote to (red) and read from (green).](https://claude.dev/media/996a30494cb2f3ede1c24e67fe2c93f6e9129a71e844fe732131edd6a2acaf38.mp4) — Animation of a 30-hour run. A database starts empty. The lead agent sets up tables called announce, assign, notes, subtasks and landed, and other tables follow. A team of 1,000 agents writes to the tables, shown as red lines running down from the team to each table, and reads from them, shown as green lines running down from each table to the same team. By hour 30 the count is 36,612 writes and 311,734 reads. Notes is the busiest table, with 20,625 writes and 177,177 reads.

[视频：在 FLT 的形式化过程中，作者给 Claude 一个数据库，但没有告诉它如何使用。主智能体建立了若干表，由 1,000 个智能体组成的团队向表中写入数据（红线），再从表中读取数据（绿线）。](https://claude.dev/media/996a30494cb2f3ede1c24e67fe2c93f6e9129a71e844fe732131edd6a2acaf38.mp4) — 动画展示了一次持续 30 小时的运行。数据库起初为空。主智能体建立了 `announce`、`assign`、`notes`、`subtasks` 和 `landed` 等表，随后又建立其他表。1,000 个智能体组成的团队向表中写入数据，用从团队向下延伸到各表的红线表示；它们也从表中读取数据，用从各表向下延伸到同一团队成员的绿线表示。到第 30 小时，累计写入 36,612 次，读取 311,734 次。`notes` 是最繁忙的表，累计写入 20,625 次，读取 177,177 次。

### 窄工具

Tools shape how Claude solves a problem by determining which actions it can take. Narrow tools can help less capable models by making a specific action easy to find and use. For example, a messaging tool gives agents a clear way to communicate.

工具通过限定可执行动作来塑造 Claude 的解题方式。窄工具把某个具体动作变得容易找到和使用，因此能帮助能力较弱的模型。例如，消息工具为智能体提供了一种明确的沟通方式。

But as Claude gets more capable, a narrow tool can become a ceiling because its author decides in advance what it can do. More capable models can make better use of general tools, which often pair a simple interface Claude understands well with a wide range of uses.

但随着 Claude 能力增强，窄工具会成为能力上限，因为工具作者提前决定了它能做什么。能力更强的模型可以更好地使用通用工具。通用工具通常只有一层 Claude 容易理解的简单接口，却能覆盖广泛用途。

In our [FLT](https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/) work, we gave agents a shared SQL database instead of a messaging tool. Claude created database tables for announcements, assignments, notes, subtasks, and finished work (Figure 5).

在 [FLT](https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/) 项目中，作者给智能体一个共享 SQL 数据库，用来替代消息工具。Claude 自行建立了公告、任务分配、笔记、子任务和已完成工作等数据表（图 5）。

### 校准不当的子智能体

Harnesses can also shape how Claude solves problems by dividing the work. With earlier models, harnesses sometimes added structure that split context across pre-defined sub-agent roles and enforced sub-agent delegation decisions.

编排框架还可以通过拆分工作来塑造 Claude 的解题方式。使用较早模型时，编排框架有时会加入结构，把上下文拆给预先定义好的子智能体角色，并强制规定子智能体委派决策。

Claude has gotten better at context management and [delegates to sub-agents without being told](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#subagent-orchestration). Across several enterprise deployments, we [found](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop) that a single agent using skills to manage its context often outperformed a pre-defined team of specialist sub-agents.

Claude 的上下文管理能力已经更强，并且会[主动把任务委派给子智能体](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#subagent-orchestration)。作者在多个企业部署中[发现](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)，单个智能体使用技能管理上下文，往往优于预先定义的专家子智能体团队。

On our support-desk benchmark, requiring Claude to send fact-finding to a specialist, rather than just making one available, raised cost per ticket by \~55%. The specialist ran its own lookups, and Claude often looked up the same order anyway (Figure 6).

在客服台基准测试中，作者只提供一个专家子智能体时，成本较低；强制 Claude 把事实查询交给专家后，单票成本上升约 55%。专家会执行自己的查询，而 Claude 往往仍会查询同一张订单（图 6）。

![An agent loop in which a must-delegate line in the prompt sends work to a specialist agent that runs its own lookups, while Claude’s own lookups continue. A bar chart shows cost per ticket rising 55%, from 1.63¢ without the mandate to 2.52¢ with it.](https://claude.dev/media/1b63d7d7ed649d4c7c889027c7753d56e502d66fd4c7e447df8554612f9aa46c.png)

_On our support-desk benchmark, a mandate to delegate fact-finding to a specialist raised average cost per ticket \~55% over the same harness with the specialist offered but not required._

_在客服台基准测试中，同一套编排框架只提供专家、但不强制委派时成本较低；强制把事实查询委派给专家后，平均单票成本上升约 55%。_

## 隐藏或扭曲资源信号

To decide how to solve a problem, Claude often benefits from knowing how much time it has, how much it can spend, and how hard to work. Harnesses can hide or distort these signals (Figure 7).

Claude 在决定如何解决问题时，通常需要知道还有多少时间、可以消耗多少资源，以及应该投入多少努力。编排框架会隐藏或扭曲这些信号（图 7）。

[Video: Claude can’t plan around a limit it can’t see, and a limit that’s too small stops the work early](https://claude.dev/media/9dba267cb8c0784bcc275a54cac28d852db79741caf18053a2f1eaf6b43e43b1.mp4) — Three paths from Claude to Done. A hidden limit cuts the work off, a visible limit that is too small makes Claude wrap up early, and a visible limit sized to the work lets it finish.

[视频：Claude 无法围绕看不见的限制来规划工作，而过小的限制会让工作提前停止](https://claude.dev/media/9dba267cb8c0784bcc275a54cac28d852db79741caf18053a2f1eaf6b43e43b1.mp4) — 三条路径从 Claude 通向完成。隐藏的限制会中断工作；可见但过小的限制会让 Claude 提前收尾；与任务规模匹配的可见限制则能让它完成工作。

### 过小的 Token 预算

Harnesses can add structure that limits Claude’s work output, such as a fixed token budget. Token use varies by model and a budget sized for one model may be too small for another.

编排框架可以加入限制 Claude 工作输出的结构，例如固定的 Token 预算。不同模型的 Token 用量不同，适合某个模型的预算，对另一个模型未必够用。

For example, thinking, which can increase output [tokens per request](https://platform.claude.com/docs/en/models/opus-5-5/migration-guide), was off by default with Claude Opus 4.8 and earlier Opus models. With Opus 5.5, it’s always on.

例如，思考功能会增加每次请求的输出 [Token 数](https://platform.claude.com/docs/en/models/opus-5-5/migration-guide)。Claude Opus 4.8 及更早的 Opus 模型默认关闭思考，Opus 5.5 则始终开启。

When a budget is too small for the task, Claude may stop before the work is done. On our support-desk benchmark, we gave Claude a 6,000-token budget for a shift of 12 tickets and showed it a countdown.

预算小于任务需要时，Claude 会在工作完成前停下。在客服台基准测试中，作者给 Claude 一个 6,000 Token 预算，让它处理一个包含 12 张工单的班次，并向它显示倒计时。

Nothing enforced the limit, but as the countdown ran low, Claude stopped and wrote hand-off notes that nothing picked up. It resolved only 41% of the last five tickets in each shift, compared with 100% for a 40,000-token budget (Figure 8).

系统并未强制执行这个限制，但倒计时接近零时，Claude 主动停止，写下了无人接手的交接笔记。每个班次最后五张工单中，它只解决了 41%；40,000 Token 预算下则为 100%（图 8）。

![An agent loop in which a 6,000-token countdown arrives with tool results and Claude writes a hand-off note that nothing picks up. A bar chart shows late-shift tickets resolved falling 59 points, from 100% with a 40,000-token budget to 41% with a 6,000-token budget.](https://claude.dev/media/86ac4a3cbcd02a37894a06307736601a5238ccab6f9a39c66dbcd6bc27839c13.png)

_On our toy support-desk benchmark, a 6,000-token budget for a shift of 12 tickets left 37 of 90 late-shift tickets resolved (41%), against 90 of 90 with the same countdown from 40,000 tokens. Late shift means the last five tickets, over 18 shifts._

_在简化版客服台基准测试中，一个包含 12 张工单的班次只给 6,000 Token 预算时，90 张班次后段工单中只有 37 张得到解决（41%）；相同倒计时从 40,000 Token 起算时，90 张全部解决。班次后段指 18 个班次各自最后五张工单。_

### 缺少时间感

Harnesses can add structure that limits how long Claude can work, such as a timeout. Without a clock that shows elapsed time against that limit, Claude can misjudge how long it has worked. It may start work it can’t finish before the timeout, or stop when it still has time to check its work.

编排框架可以加入限制 Claude 工作时长的结构，例如超时限制。如果编排框架没有提供一个时钟，让 Claude 看到已用时间和剩余上限，Claude 会误判自己已经工作了多久。它会在超时前来不及完成时启动某项工作，或者明明还有时间检查工作却提前停止。

Opus 5.5 is [highly responsive to elapsed time](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5#time-signals-for-multi-agent-harnesses) when a harness shows it. This is useful for managing sub-agents, where Claude has to make decisions about how to use its allotted time. With a time budget, Claude can pace its work and keep more sub-agents working in parallel to finish sooner.

编排框架显示已用时间时，Opus 5.5 对[时间信号高度敏感](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5#time-signals-for-multi-agent-harnesses)。这对管理子智能体很有帮助，因为 Claude 需要决定如何使用分配给自己的时间。给定时间预算后，Claude 可以控制工作节奏，让更多子智能体并行工作，从而更早完成。

### 强化词

Earlier models were less responsive to instructions. Harnesses added structure to elicit effort from Claude, including instruction boosters like IMPORTANT, MUST, or CRITICAL.

较早的模型对指令不够敏感。编排框架加入了额外结构来激发 Claude 的努力，例如 IMPORTANT、MUST 或 CRITICAL 这类指令强化词。

Claude has since become [more responsive](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#tool-usage) to the system prompt, and you can use the [effort parameter](https://platform.claude.com/docs/en/build-with-claude/effort) to control how much work it does. Boosters are now a secondary, uncalibrated effort signal. In our support-desk benchmark, “be extra careful on every ticket” added a check of the customer’s refund history on refund tickets, raising cost about 11% (Figure 9).

Claude 后来对[系统提示词更加敏感](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#tool-usage)，并且可以使用[努力程度参数](https://platform.claude.com/docs/en/build-with-claude/effort)控制投入多少工作。强化词现在只是次要且未校准的努力程度信号。在客服台基准测试中，“每张工单都要格外小心”这条指令让 Claude 在退款工单上额外检查客户的退款历史，使成本上升约 11%（图 9）。

![An agent loop in which a be-extra-careful line in the prompt adds a refund-history check. A bar chart shows cost per ticket rising 11%, from 1.59¢ without the booster to 1.77¢ with it.](https://claude.dev/media/51df205dfbd50998dd82112ce4bb80eca5065849fb908c0acce8e404f4d9db61.png)

_On our support-desk benchmark, a booster telling the agent to be extra careful on every ticket raised cost 11% per ticket on average._

_在客服台基准测试中，要求智能体对每张工单都格外小心的强化词，使平均单票成本上升 11%。_

## 增加和删除结构

### 总体指导

Here is our current guidance for how to resolve and avoid these anti-patterns.

以下是作者当前关于解决和避免这些反模式的指导。

**Verification**

- [Run checks](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/) on finished work against clear completion criteria.
- Send specific verification failures back to Claude, and limit retries.
- Avoid redundant verification instructions or intermediate quality review steps.

**验证**

- 依据清晰的完成标准，对已完成的工作[运行检查](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/)。
- 把具体的验证失败结果发回给 Claude，并限制重试次数。
- 避免冗余验证指令或中间质量审查步骤。

**Effort**

- Control how hard Claude works with [effort](https://platform.claude.com/docs/en/build-with-claude/effort).
- Avoid boosters (IMPORTANT, MUST, CRITICAL) and scripted reasoning.
- If work looks shallow, try higher effort before adding instructions.

**努力程度**

- 使用[努力程度参数](https://platform.claude.com/docs/en/build-with-claude/effort)控制 Claude 投入多少工作。
- 避免强化词（IMPORTANT、MUST、CRITICAL）和脚本化推理。
- 如果工作显得浅薄，先提高努力程度，再考虑增加指令。

**Process guidance**

- Give Claude the goal, [the reasons behind it](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#add-context-to-improve-performance), and completion criteria.
- Avoid prescribing steps unless their order or completeness matters.
- Remove outdated rules.
- For the rules you keep, say when they apply and why.

**流程指导**

- 把目标、[目标背后的原因](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#add-context-to-improve-performance)和完成标准交给 Claude。
- 除非步骤顺序或完整性确实重要，不要规定具体步骤。
- 删除过期规则。
- 对保留下来的规则，说明适用条件和原因。

**Tool design**

- Give Claude general tools with simple interfaces (e.g., shell or SQL).
- Avoid overlapping, single-purpose tools.
- Keep narrow tools that enforce a boundary or that testing shows are useful.

**工具设计**

- 为 Claude 提供接口简单、用途广泛的通用工具，例如 shell 或 SQL。
- 避免功能重叠、只服务单一用途的工具。
- 保留能够强制执行边界，或经测试证明有用的窄工具。

**Multi-agent**

- Tell Claude [when sub-agent delegation is worthwhile](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5#controlling-subagent-spawning).
- Avoid mandatory delegation.
- Let Claude [divide work by the context each part needs](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop).
- Avoid fixed sub-agent roles (e.g., roles that mirror your org chart).

**多智能体**

- 告诉 Claude [哪些情况值得把任务委派给子智能体](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5#controlling-subagent-spawning)。
- 避免强制委派。
- 让 Claude [按照每部分工作所需的上下文来拆分任务](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)。
- 避免固定子智能体角色，例如照搬组织结构图设置的角色。

**Resource signals and persistence**

- Show Claude the real time and token limits it should plan around.
- Say whether to finish quickly or use the resources available.
- If Claude [stops early](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2), name the kinds of stops to avoid, but keep required approvals.
- Avoid resource limits that are too small for the task, but keep hard limits as backstops.

**资源信号与持续性**

- 让 Claude 看到规划工作时需要遵循的真实时间和 Token 限制。
- 明确要求快速完成，还是充分利用可用资源。
- 如果 Claude [提前停止](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)，要说明需要避免哪些停止情形，同时保留必要的审批。
- 避免设置小于任务需要的资源限制，同时保留硬性上限作为兜底。

### 应用这些指导

We also capture this guidance in a [skill](https://github.com/anthropics/skills/tree/main/skills/claude-api) that can be run in Claude Code. To audit your Claude Code instructions, such as `CLAUDE.md` and skills, update in your terminal, run this in a session:

作者还把这份指导写进一个可在 Claude Code 中运行的[技能](https://github.com/anthropics/skills/tree/main/skills/claude-api)。要审查 `CLAUDE.md` 和技能等 Claude Code 指令，先在终端更新，再在会话中运行：

```text
$ claude update
$ claude
> /doctor prompt-audit
```

For custom harnesses built on [Claude Platform](https://platform.claude.com/), run the following commands in your agent’s working directory to check prompts, tool descriptions, or skills:

对于基于 [Claude Platform](https://platform.claude.com/) 构建的自定义编排框架，在智能体工作目录中运行以下命令，检查提示词、工具描述或技能：

```text
$ claude update
$ claude
> /claude-api prompt-audit
```

You can also check the harness code itself for anti-patterns:

还可以直接检查编排框架代码中的反模式：

```text
> /claude-api harness-audit
```

We planted eight anti-patterns in our support-desk benchmark one at a time and ran the matching audit on each. On average, the audit commands reduced cost per ticket by about 23% (Figure 10). We planted these patterns ourselves, so treat this as illustrative.

作者在客服台基准测试中依次植入了八个反模式，并分别运行对应的审计命令。平均来看，审计命令使单票成本下降约 23%（图 10）。这些模式由作者自行植入，因此只应把它看作示例性结果。

![Two bar charts. Cost per ticket is 2.23 cents with the anti-patterns and 1.72 cents after the audits, down 23%. Accuracy is 99.1% with the anti-patterns and 99.9% after the audits, up 0.8 points.](https://claude.dev/media/ead32ed2119e1177324bddc8d671a485b83983c76fd2e916a39c7930a767d292.png)

_On our support-desk benchmark, the audits cut cost per ticket by about 23% and accuracy rose around 0.8 points. Each bar averages five prompt and three harness patterns, each injected and measured separately._

_在客服台基准测试中，审计使单票成本下降约 23%，准确率上升约 0.8 个百分点。每根柱分别平均了五个提示词模式和三个编排框架模式，这些模式都单独注入并测量。_

We’ve found these guidelines to be generally useful, but they may not apply to every harness. To measure the effect on your own harness, run evals before and after applying the audits’ suggested changes, and compare score and cost. To find problems with your harness outside the scope of the guidance here, let Claude tell you.

作者发现这些指导原则总体上很有用，但它们未必适用于每个编排框架。要衡量改动对自有编排框架的影响，应在应用审计建议前后分别运行评估，并比较得分和成本。对于本文指导范围之外的编排框架问题，可以让 Claude 主动报告。

In unattended runs, give Claude a tool to report problems with its task or environment, such as a missing file, a credential that doesn’t work, or a tool that fails without an error. These reports can reveal harness problems you might otherwise miss. `/claude-api harness-audit` suggests adding this tool to unattended harnesses that don’t have one. If your project keeps the reports, the audit uses them as evidence.

在无人值守运行中，为 Claude 提供一个报告任务或环境问题的工具，例如文件缺失、凭证失效，或者工具失败却不返回错误。这些报告会暴露原本容易漏掉的编排框架问题。推荐给没有该工具的无人值守编排框架增加报告工具。`/claude-api harness-audit` 会建议增加这个工具；如果项目保存这些报告，审计会把它们作为证据。

Over time, this guidance and the “goldilocks” zone of harness structure change as Claude gets more capable. These commands are updated to capture our best, current guidance, so you can continue to use these commands to calibrate your prompts and harnesses to Claude’s capabilities.

随着 Claude 能力提升，这份指导以及编排框架结构的“刚刚好”区间都会变化。相关命令会持续更新，以反映作者当前最好的指导，因此可以继续使用这些命令，根据 Claude 的能力校准提示词和编排框架。
