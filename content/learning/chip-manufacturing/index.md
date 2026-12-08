---
title: 芯片制造——从沙子到芯片
tags:
  - learning
  - chip-manufacturing
  - semiconductor
description: 学习主页：芯片制造主线流程的知识库索引与 3D 模拟入口。覆盖从石英砂提纯、晶圆制造、光刻蚀刻、掺杂金属化到封装测试的完整工序链。
---

# 芯片制造——从沙子到芯片

> 学习主页 | 方法论参考：[[clippings/how-i-use-llms-to-learn|我是如何用大语言模型学习复杂主题的]]

芯片是今天所有计算设备的心脏，但它是怎么造出来的？这片指甲盖大小的硅片上，是如何塞进上百亿个晶体管、再用比头发丝细几千倍的导线把它们连起来的？

这个学习项目把芯片制造的主线流程拆成四站，每站一篇笔记，最后有一个可以动手玩的 [3D 模拟](/static/learning/chip-manufacturing/simulation.html)，带你跟着一块「沙子」走完从采矿到交付的全程。

## 知识库章节

- [[from-sand-to-wafer|第 1 站：从沙子到晶圆]] — 石英砂如何变成 99.9999999% 纯度的单晶硅锭，再切成镜面晶圆。
- [[lithography-and-etching|第 2 站：光刻与蚀刻]] — 如何把电路图案「印」到晶圆上，再把它刻出来。
- [[deposition-doping-and-metallization|第 3 站：沉积、掺杂与金属化]] — 晶体管如何长出来、导线如何连起来。
- [[packaging-and-testing|第 4 站：封装与测试]] — 晶圆如何切成一颗颗芯片、封装后如何筛出合格品。

## 怎么玩模拟

打开 [3D 模拟](/static/learning/chip-manufacturing/simulation.html)，跟着小车走完四个阶段：提纯拉晶 → 光刻蚀刻 → 堆叠连线 → 封装交付。每个阶段都有暂停控件和文字解说，对应上方四篇笔记。

## 已核实来源

关键事实已通过维基百科交叉验证：

- 硅熔点 1414°C、沸点 3265°C
- 光刻波长演进：365 nm（I 线）→ 248 nm（KrF）→ 193 nm（ArF，DUV）→ 13.5 nm（EUV）
- EUV 光用反射镜（玻璃吸收 13.5 nm 光），商用 EUV 光刻机由 ASML 独家供应（2025 年底中国研制出原型机）
- 主流晶圆直径 300 mm，450 mm 过渡因成本受阻
- 离子注入会损伤晶格，需退火修复

## 相关剪报

- [[after-the-ai-crash|AI 崩溃之后]] — 芯片制造能力是 AI 行业资本支出讨论的核心环节。
