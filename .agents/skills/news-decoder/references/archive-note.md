# 归档解读结果到知识库（`content/notes/`）

本文件仅在用户**明确要求**将解读结果「存笔记 / 入库 / 保存到 notes / 归档」时读取并执行。默认对话解读流程不写任何文件。

## 1. 前置检查与同名冲突护栏

1. 目标路径固定为 `content/notes/<slug>.md`，文件名使用英文小写短横线格式（如 `cewc-2026-news-decode.md`）。
2. 写入前必须检查目标文件是否已存在；若已存在，立即停下询问用户「覆盖」还是「换一个 slug」，未经明确确认不得覆盖旧笔记（避免破坏已有 `[[Wiki-link]]`）。

## 2. 检索关联笔记与标签

1. 搜索 `content/notes/` 及其他子目录，找出 1–3 篇主题相关的真实笔记，用最短路径 `[[Wiki-link]]`（如 `[[macro-economy-notes]]`）建立连接；没有强相关笔记时不要硬凑不存在的链接。
2. 只能从 `content/tags.json` 白名单里挑 2–4 个（单篇上限 4）小写 `kebab-case` 标签（如 `policy`、`macro-economy`、`economics`、`analysis-framework`、`management`、`communication`、`tech-industry`、`reading-note`）。禁止中文、空格、大小写混写与 `/` 层级写法；确需新标签先运行 `npm run sync-tags` 登记。

## 3. 笔记格式模板

严格遵循仓库 `AGENTS.md` 与 `templates/default.md` 规范：使用简体中文（`zh-CN`），中英文、数字与中文之间保留空格，禁止在标题和正文中出现 emoji。

```markdown
---
title: <清晰紧凑的中文标题，如「某会议通稿/某内部信官话解读」>
tags:
  - <tag-1>
  - <tag-2>
description: <一句话说清这份文本是什么、解读出的核心意图是什么>
source: <可选，真实存在的原文 URL；纯粘贴文本且无 URL 时省略此行>
---

> [!note] 一句话核心结论
> <不超过 50 字的大白话结论，可顺手关联 1–3 个真实存在的 [[Wiki-link]]>

## 背景与边际变化

- （可选：有明确前置政策或历史脉络对照时保留，无则省略整节）

## 逐句/逐段解码

- **【原文摘录】**：「……」
  - **大白话翻译**：……
  - **潜台词与约束**：……

## 落地预判与影响

- **短期动作**：……
- **受影响群体**：……
```

## 4. 格式化、同步标签与汇报

1. 运行单文件格式化：

   ```bash
   npx prettier --write content/notes/<slug>.md
   ```

2. 同步全站标签索引：

   ```bash
   npm run sync-tags
   ```

   若失败，退回 `npx tsx scripts/sync-tags.ts`。如果命令均不可用，在汇报中明确写明「未完成格式化 / 标签索引未更新」，绝不假装执行成功。

3. 向用户输出简明归档摘要：文件路径、使用的标签、关联的笔记链接，以及格式化与标签同步的真实执行结果。
