---
title: JavaScript 表格库选型：按任务而不是按速度
date: 2026-12-07
tags:
  - frontend
  - javascript
  - performance
description: 基于九套同数据表格测评，按小表、大表、可编辑表和 React 自建场景选择 JavaScript 表格库，并识别速度以外的真实成本
source: https://datahub.io/blog/javascript-table-library-bakeoff
---

> [!note] 一句话概念
> 表格库没有单一冠军：小表用原生 `<table>`，大表用 AG Grid Community，可编辑表用 Tabulator，React 里要自己的结构和样式则用 TanStack Table 加 virtualizer（只渲染可见行）。真正决定选型的是文本可复制性、失败模式、许可证和维护状态；React 场景可结合 [[react]]，包体积取舍可参考 [[how-baseline-can-help-ship-less-javascript]]。

## 它解决什么问题

常见对比只给功能矩阵，最后一句往往是“取决于场景”。DataHub 用同一份数据把 8 个库和原生表格各做了一遍，覆盖 1,000 到 500,000 行，并同时测包体积、代码行数、渲染、滚动、排序、文本选择和编辑。

## 它的核心机制是什么

| 任务                                | 首选                                                 | 关键代价                                                                 |
| ----------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------ |
| 页面里展示几千行                    | 原生 `<table>`；需要点击排序时可选 Observable Inputs | 10k 行以上别硬撑；原生表每行都参与布局                                   |
| 500k 行以内的大表格，内置排序和过滤 | AG Grid Community                                    | 快速启动约 332 kB；grouping、pivot、范围复制和 Excel 导出属于 Enterprise |
| 可编辑单元格和范围粘贴              | Tabulator                                            | MIT 可用；配置错误可能在无日志下退化为极慢渲染                           |
| React 中要完全控制 DOM 与 CSS       | TanStack Table 加 virtualizer                        | Headless，示例约 150 行；搜索、键盘和虚拟化要自己写                      |

- **速度通常不是分水岭**：Glide、RevoGrid、TanStack、Tabulator 和 AG Grid 都能在 500k 行下保持 60 fps，排序约 0.1–0.42 秒。Perspective 和 DataTables 才明显落后，后者连官方 FAQ 都把规模上限指向约 50k 行。
- **数据站先看文本能力**：虚拟化后只有可见单元格在 DOM 里，Ctrl-F 本来就只能搜到当前窗口。canvas 表格连文本选择都没有；AG Grid 要显式开启单元格选择，Perspective 和 RevoGrid 则会阻止选择。
- **失败方式比最快值重要**：Tabulator 在父容器没有确定高度时仍会渲染全部行，50k 行实测 88 秒且没有日志；AG Grid 面对同类错误会直接显示空表，至少人能立刻发现。
- **维护状态也要进评分**：Glide 最后稳定版停在 2024 年 2 月，只支持 React 16–18。作者最初把它列入大表方案，后来因维护风险撤销。

## 它在什么场景下不适用

- **要分组、透视、范围复制或 Excel 导出时**：AG Grid Community 的 MIT 许可不等于功能全包，这些能力需要 Enterprise；应把许可证成本放进选型，而不是先接入再补票。
- **必须允许用户查找和复制真实文本时**：不要只看截图和帧率。优先选原生表格、Tabulator 或 TanStack，或者明确接受 canvas/受控选择带来的交互损失。
- **把这份 benchmark 当绝对排名时**：数据来自单台 M4、无头 Chromium、五次加载中位数，且 demo 由 Agent 在作者指导下生成。它适合判断数量级，实际项目仍需用真实数据、浏览器和目标交互重新测量。
