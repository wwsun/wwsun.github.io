---
title: Deno
date: 2026-02-06 14:37:55
tags:
  - javascript
draft: false
description: Deno is an open source JavaScript, TypeScript, and WebAssembly runtime with secure defaults and a great developer experience, built on V8, Rust, and Tokio.
source: https://deno.com/
---

Deno (/ˈdiːnoʊ/, pronounced dee-no) is an open source JavaScript, TypeScript, and WebAssembly runtime with secure defaults and a great developer experience. It's built on V8, Rust, and Tokio.

- **企业级安全性：** 需要严格控制代码执行权限。
- **Web 标准追随者：** 希望代码更接近浏览器原生环境，减少非标准 API 的依赖。
- **轻量级脚本/边缘计算：** Deno Deploy 提供的边缘托管体验非常出色。

## Deno vs Bun

[[deno-vs-bun|Deno vs Bun]]

## Deno Sandbox

Deno Sandbox 提供轻量级 Linux 微型虚拟机（运行在 Deno 部署云中），以深度防御的安全机制运行不可信代码。可通过 JavaScript 或 Python SDK 以编程方式创建，启动时间不到一秒；也支持通过 SSH、HTTP 交互，甚至直接在沙箱中打开 VS Code 窗口。

```js
import { Sandbox } from "@deno/sandbox"

await using sandbox = await Sandbox.create()
await sandbox.sh`ls -lh /`
```

- 产品页：<https://deno.com/deploy/sandbox>
- 发布说明：<https://deno.com/blog/introducing-deno-sandbox>
