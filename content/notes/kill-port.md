---
title: 查找并清理进程占用
date: 2026-03-24
tags:
  - cli
  - dev-tools
draft: false
description: "在 macOS/Linux 上查找并释放被占用端口的常用命令。"
source:
---

查找占用 3000 端口的进程 PID

```bash
lsof -ti:3000

# OUT: 99740
```

查看进程详情

```bash
ps -p 99740 -o pid,ppid,command
```

杀进程

```bash
# -9 - 信号编号，代表 SIGKILL 信号，强制终止
kill -9 99740
```
