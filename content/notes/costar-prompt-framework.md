---
title: COSTAR 提问框架
date: 2025-12-26 09:47
description: Context、Objective、Style、Tone、Audience、Response 六维结构化提问框架
source: https://towardsdatascience.com/how-i-won-singapores-gpt-4-prompt-engineering-competition-34c195a93d41/
tags:
  - prompt-engineering
---

- Context 说清楚背景信息
- Objective 说清楚需要完成的任务目标是什么
- Style 明确写作风格
- Tone 情感语调
- Audience 明确受众
- Response 响应格式

也可以将 Style-Tone-Response 合并为输出要求

例子

> 我刚买了一台索尼ATM4的相机 我之前没用过这类专业的数码相机 不管是摄影的理论知识 还是相机的功能参数 对这方面的知识储备几乎为零 你现在给我写一篇详细的 关于A7M4的使用教程文档 让我能快速的掌握相关的理论知识 并能上手使用它 参考科普帖子和产品说明书的风格 用平稳冷静客观的语气阐述 介绍的时候 尽可能的用相机小白听得懂的文字描述 因为我是零基础 最后请结构化的输出详细的文本 不得低于3,000字

## Context 文档模板

动手提问前，先把背景写成一份简短文档，五个问题即可：

1. 项目的背景是什么
2. 之前尝试过什么
3. 什么是成功，什么是失败
4. 谁会受影响
5. 有哪些约束条件
