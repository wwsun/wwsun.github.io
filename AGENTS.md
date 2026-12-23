# AGENTS.md

本仓库是 Weiwei Sun 的 Knowledge Vault：内容用 Obsidian 编写，由 Quartz v5（TypeScript + Preact）构建为静态站点。工作区里既有可直接编辑的 Markdown 内容，也有可改动的站点代码与检查脚本。

## 命令

```bash
# 单文件格式化（内容改动首选，秒级完成）
npx prettier --write content/notes/some-note.md

# 单文件测试（改动 quartz/ 或 scripts/ 后优先跑对应的一个）
npx tsx --test quartz/site-layout.test.ts

# 提交前必跑：类型检查 + 内容完整性 + 标签同步校验（与 CI 一致）
npm run check

# 只查内容：frontmatter、标签格式、断链、缺失媒体
npm run check:content

# 提交前校验标签白名单、单篇上限与近重复
npm run check:tags

# 把内容里确实新增的标签登记进白名单
npm run sync-tags

# 打印词频分布，找可合并或退役的标签
npm run tags:report

# 全量单元测试（CI 会跑，本地按需）
npm test

# 本地预览，默认 http://localhost:8080
npm start

# 全量格式化，只在大批量改动后使用
npm run format

# 首次检出，或改过 quartz.config.yaml 的插件配置后
npm run install-plugins
```

改动只落在内容时，单文件 prettier 加 `npm run check:content`、`npm run check:tags` 就够；动了 `quartz/`、`scripts/` 或站点配置，再补 `npm run check` 和相关单测。

## 该做

- 用简体中文写作，表达紧凑、客观、清晰；宁可短，不要凑字数
- 新建笔记先对齐 `templates/default.md` 的字段结构（该文件用 Templater 语法，`<% %>` 占位符不能原样留在成稿里）
- frontmatter 必须有 `title`、`date`、`tags`、`description`；`date` 是文章列表的排序依据，写真实创建日期（`YYYY-MM-DD`）；剪藏、译文、引用外部文章时补 `source`
- 内部链接用最短路径 `[[我的笔记]]` 或 `[[my-note|显示文本]]`，新建内容前先检索 `content/` 中可关联的已有笔记
- 用 Obsidian Callout 组织提示信息（`> [!note]`、`> [!warning]`）
- 文件名用描述性、URL 友好的短横线格式（`my-new-post.md`）
- tags 只用小写英文与短横线，从 `scripts/tag-taxonomy.md` 的 51 个类目里挑 2–4 个（上限 4 个）；具体工具、型号、公司名不再单独建标签
- 回答基于知识库的问题时，先读对应子目录的 `index.md`，再打开相关笔记综合作答

## 不该做

- 不要在 Markdown 能表达的地方塞复杂 HTML
- 不要在标题和正文里用 emoji
- `content/tags.json` 是标签白名单：新增标签必须先用 `npm run sync-tags` 登记，只有删除、合并标签时才手工编辑
- 不要新增与已有标签仅差复数或连字符的变体（`ai-agents` / `ai-agent`），`check:tags` 会直接失败
- 不要为了让第 5 个标签过关而上调 `scripts/tag-policy.json` 的 `ceiling`，先合并或退役旧标签
- 不要靠往 `scripts/content-baseline.json` 加条目让新问题通过，那份清单只收历史遗留债务
- 不要在 `public/`、`.quartz/`、`.quartz-cache/` 里改任何东西，都是构建产物
- 未获明确授权时，不要改 `quartz/` 核心逻辑，也不要重命名或删除已有内容文件（会打断 `[[Wiki-link]]`）

## 博客写作

- 原创 `content/blog/` 遵循 `.agents/skills/blog-writing/SKILL.md`：先确认判断力与读者场景；失败案例、数字、取舍理由等材料必须来自作者本人，不得代写
- 成稿润色用 humanizer-zh，只改表达，不新增事实或强化结论

## 关键入口

- `quartz.config.yaml`：站点元信息与插件管道，页面行为大多在这里声明
- `quartz/site-layout.ts`：本仓库对 Quartz 布局的定制入口，改样式与页面结构从这里入手
- `scripts/check-content.ts` 与 `scripts/content-baseline.json`：内容体检的实现与历史遗留放行清单
- `scripts/tag-policy.json`：标签白名单上限（`ceiling`）与单篇超限的存量债务（`overLimit`），两个值都只该变小
- `scripts/tag-taxonomy.md`：51 个标签类目，以及旧细分标签折叠到类目的明细；新笔记只能从中选
- `content/` 按体裁划分，不要混放：`blog/` 原创长文，`clippings/` 剪藏与译文，`learning/` 体系化专题学习，`notes/` 知识卡片与工具手册
- `content/` 各子目录的 `index.md` 只写定位与导读，文章列表由 Quartz 按元数据渲染，无需手工维护链接
- `.agents/skills/`：项目内置技能；`.claude/skills` 只是本地软链指向它（未纳入版本库），新增技能写进 `.agents/skills/`

## 工具链

- Node.js `>= 22`，实际版本见 `.node-version`（v22.16.0），用 fnm 切换
- 只用 npm，仓库带 `package-lock.json`；CI 用 `npm ci`
- TS 脚本用 `tsx` 直接跑，类型检查走 `tsc --noEmit`（即 `npm run check:types`）
- 格式交给 Prettier，配置见 `.prettierrc`（100 列、无分号、2 空格），不要手工对齐
- Quartz CLI 通过 `npx quartz` 调用，`npm start` 已封装 `npx quartz build --serve`

## 安全与权限

无需确认即可执行：

- 读文件、搜代码、列目录
- 单文件 prettier、单文件 `tsx --test`
- `npm run check`、`npm run check:content`、`npm run sync-tags`、`npm test`

先征求确认：

- `npx quartz sync`（推送远端并触发线上部署）
- `git push`、修改 `quartz/` 核心逻辑
- 删除或重命名已有内容文件
- 安装或升级依赖、批量覆盖多个文件

## 提交与 PR

- 提交信息遵循 Conventional Commits，用中文写清做了什么：`feat(build): 新增内容完整性检查`、`docs(notes): 补充某个主题笔记`
- PR 需要过 `.github/workflows/site-ci.yaml` 的三步：`npm run check`、`npm test`、`npx quartz build`
- 改动尽量小且聚焦，一个提交只解决一件事
