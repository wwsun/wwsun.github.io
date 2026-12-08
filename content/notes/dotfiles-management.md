---
title: 用 bare repo 管理 HOME 目录中的 dot files
date: 2026-04-10
tags:
  - cli
  - git
draft: false
description: "用 Git bare repo 管理 dotfiles 的初始化、别名与跨机器同步方法。"
source:
---

```bash
# 初始化
git init --bare $HOME/.dotfiles
alias dotfiles='git --git-dir=$HOME/.dotfiles/ --work-tree=$HOME'
dotfiles config status.showUntrackedFiles no

# 添加到 ~/.bashrc 或 ~/.zshrc
echo "alias dotfiles='git --git-dir=$HOME/.dotfiles/ --work-tree=$HOME'" >> ~/.zshrc

# 跟踪文件
dotfiles add ~/.zshrc ~/.vimrc ~/.gitconfig
dotfiles commit -m "init dotfiles"
dotfiles remote add origin git@github.com:you/dotfiles.git
dotfiles push
```
