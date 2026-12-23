# Weiwei Sun's Knowledge Vault

探索 AI Agent 与低代码的边界，专注于智能体开发、低代码应用与设计工程化的个人知识库。

- 在线访问：[https://wwsun.github.io](https://wwsun.github.io)
- RSS 订阅：[https://wwsun.github.io/index.xml](https://wwsun.github.io/index.xml)

## 项目定位

本仓库是 **Weiwei Sun** 的个人知识库。项目通过 **Obsidian** 进行本地双链笔记管理，结合 **Quartz v5** 静态站点生成器发布为支持全文检索、双向链接与暗色模式的在线知识库，并内置一套 **AI Agent Skills** 辅助日常写作、中英双语网页剪藏、3D 模拟交互学习与知识库治理。

## 内容架构

所有笔记与静态资源均位于 `content/` 目录下：

| 目录 / 文件          | 说明                                                                         |
| -------------------- | ---------------------------------------------------------------------------- |
| `content/blog/`      | 原创深度长文与体系化思考（AI Agent 架构、Claude Code 实践、工程化等）        |
| `content/learning/`  | 系统化专题学习产出（结合「知识库 + 低多边形 3D 模拟动画」的交互笔记）        |
| `content/clippings/` | 精选业界前沿技术文章、工程规范与中英双语对照译文                             |
| `content/notes/`     | 通用知识卡片、技术词条、工具链手册、提示词模板、读书笔记与实践备忘           |
| `content/assets/`    | 图片与静态媒体资源                                                           |
| `content/*.base`     | Obsidian Bases 数据视图配置文件                                              |
| `content/tags.json`  | 全站标签白名单（`npm run sync-tags` 登记，上限见 `scripts/tag-policy.json`） |

## 技术栈

- **静态站点引擎**：[Quartz v5](https://quartz.jzhao.xyz/)（TypeScript + Preact + Unified/Remark/Rehype）
- **内容创作与管理**：[Obsidian](https://obsidian.md/)（支持 Wikilinks、Callouts、Mermaid、KaTeX、Bases、Canvas）
- **样式与构建**：LightningCSS + Sass + esbuild
- **AI 辅助工作流**：内置 `.agents/skills/` 技能集（支持 Claude Code / Codex / OpenCode）

## 快速开始

### 环境要求

- **Node.js**：`>= 22`（推荐使用 `fnm` 管理版本）
- **npm**：`>= 10.9.2`

### 本地运行

```bash
# 1. 克隆仓库
git clone https://github.com/wwsun/wwsun.github.io.git
cd wwsun.github.io

# 2. 安装依赖
npm install

# 3. 启动本地预览服务器（默认 http://localhost:8080，支持热重载）
npm start
```

## 常用命令

```bash
# 本地构建并启动预览服务
npm start

# 把内容里的新标签登记进 content/tags.json 白名单
npm run sync-tags

# 校验标签白名单、单篇上限（4 个）与近重复变体
npm run check:tags

# 打印标签词频分布，辅助合并与退役
npm run tags:report

# 单文件格式化（日常编辑推荐）
npx prettier --write content/path/to/file.md

# 全量代码与文档格式化
npm run format

# TypeScript 类型检查 + 内容完整性检查
npm run check

# 只跑内容检查（frontmatter、标签、链接、媒体）
npm run check:content

# 运行全量单元测试
npm test

# 同步安装 quartz.config.yaml 中声明的社区插件
npm run install-plugins

# 同步并部署站点
npx quartz sync
```

## 写作与维护约定

1. **Frontmatter 规范**：新建笔记参考 `templates/default.md`，必须包含完整的 `title`、`date`、`tags`、`description`（外部剪藏或引用需补充 `source`）；`date` 决定文章列表的排序：
   ```yaml
   ---
   title: "笔记标题"
   date: 2026-01-01
   tags:
     - agent
   description: 一句话概括核心内容
   source: https://example.com/optional-source
   ---
   ```
2. **文件命名**：使用描述性、URL 友好的短横线格式（`foo-bar.md`）。
3. **内部链接**：统一使用最短路径的 `[[Wiki-link]]` 格式（如 `[[my-note|显示文本]]`）。
4. **标签预算**：每篇最多 4 个标签，从 `scripts/tag-taxonomy.md` 的 51 个类目里选；确需新标签时先合并或退役旧类目，再 `npm run sync-tags` 登记，与已有标签仅差复数或连字符会直接失败。

## Agent Skills

仓库在 `.agents/skills/` 下沉淀了面向知识库创作与维护的专用技能：

- `read-and-learn`：外部资料精读，产出极简概念笔记或中英双语剪藏
- `learn-with-simulation`：「知识库构建 + 准确性验证 + 低多边形 3D 模拟动画」系统学习工作流
- `vault-manager`：Frontmatter 补全、目录索引同步、断链检查与非语义化附件重命名
- `news-decoder`：政策通稿、会议纪要与公关辞令的解读与拆解
- `frontend-design`：面向 Web 页面的视觉设计与实现规范
- `critical-thinking-skill`：基于《学会提问》方法论的逻辑与论证审计
- `obsidian-markdown` / `obsidian-bases` / `json-canvas`：Obsidian 专属语法与视图编辑支持

## About 页内容关联

- 精选项目直接维护在 `scripts/featured-projects.json`，数组顺序即页面展示顺序。每项包含仓库名称、简介、源码链接、可选项目主页、主要语言和归档状态。
- 工作流文章使用 `workflow` 标签，只关联 `content/blog/` 和 `content/notes/` 中的已发布文章。About 页按日期展示最近 8 篇，并链接到 `#workflow` 的完整列表。

## 内容体检

`npm run check` 会先跑 TypeScript 类型检查，再执行 `scripts/check-content.ts` 与 `scripts/sync-tags.ts --check`，校验 frontmatter、标签格式、本地链接与媒体引用，并校验标签白名单、单篇上限（4 个）与近重复变体；白名单上限和存量超限债务记录在 `scripts/tag-policy.json`。历史遗留问题可记录在 `scripts/content-baseline.json` 作为 warning 放行（当前清单为空）；新增的断链或缺失媒体会直接让检查失败，已修复的 baseline 条目会提示移除。
