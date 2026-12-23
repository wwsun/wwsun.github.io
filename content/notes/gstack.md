---
title: gstack
date: 2026-04-13
tags:
  - claude-code
  - agent
  - skills
draft: false
description: gstack 的 Claude Code 工作流索引，按规划、评审、QA 和发布组织常用 Skill。
source: https://github.com/garrytan/gstack
---

gstack 将 Claude Code 的任务拆成规划、设计、评审、QA 和发布等角色。它的价值在于提供一套现成的命令入口；实际使用时仍需根据项目约束选择命令，不必完整执行所有阶段。

## 常用工作流

```text
需求分析：/office-hours → /plan-ceo-review
方案设计：/autoplan
代码评审：/review
问题定位：/investigate
浏览器验证：/browse → /qa
安全审查：/cso
发布与复盘：/ship → /canary → /retro
```

- `/autoplan` 组合产品、设计和工程视角的计划评审，适合需求边界尚不清晰的任务。
- `/review` 负责代码评审，`/qa` 负责真实应用验证，两者不能互相替代。
- 只报告问题而不修改代码时使用 `/qa-only`。
- 大型变更可增加 `/cso`；普通改动不必叠加全部审查命令。

安装、命令参数和最新能力以[官方文档](https://github.com/garrytan/gstack)为准。
