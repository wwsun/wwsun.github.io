---
title: "Agent Skill 设计：20 条实战经验"
date: 2026-11-26
tags:
  - agent-skill
  - skill-development
  - skills-design
  - benchmark
draft: false
description: >-
  基于 anthropics/skills、google/skills 与 openai/skills 三个官方仓库的 282 个样本分析，从触发边界、结构组织、正文写法到校验迭代，总结 20 条编写 Agent Skill 的经验。
source: null
---

Agent Skill 的文件形态很简单，一个带 YAML frontmatter 的 Markdown 文件就能开始。真正落地时，难点集中在四个问题：模型何时加载它，加载后要读多少上下文，指令该写到多细，以及怎样确认它确实有用。它们分别对应触发边界、知识组织、正文写法和校验迭代。

本文梳理了三个官方仓库的 282 个 Skill：[anthropics/skills](https://github.com/anthropics/skills)（19 个，重点是 `skill-creator` 与 pdf、xlsx、pptx、frontend-design 等生产级 Skill）、[google/skills](https://github.com/google/skills)（`skills/` 目录下 219 个）以及 [openai/skills](https://github.com/openai/skills)（`skills/` 目录下 44 个，含 `.system` 5 个与 `.curated` 39 个），统计了 frontmatter、正文行数、目录结构与元数据写法，整理出 20 条经验。基础原则可以参考 [[blog/write-agent-skill|How to write good agent skills]]、[[blog/building-skills-for-claude|Agent Skills 构建指南]]；复杂 Skill 的上下文拆分，可以继续看 [[blog/agent-skill-sub-agent-pattern|用 Sub-Agent 设计复杂 Skill]]。

| 仓库                | 样本数 | 正文中位行数（最大 / >500 行） | 典型目录与配置特征                                                     |
| ------------------- | ------ | ------------------------------ | ---------------------------------------------------------------------- |
| `anthropics/skills` | 19     | 147（616 / 1）                 | 结构极简，重 `skill-creator` 评测闭环与反模式                          |
| `google/skills`     | 219    | 240（881 / 9）                 | 214/219 带 `references/`，`metadata` 驱动 `index.json` 路由            |
| `openai/skills`     | 44     | 138（693 / 3）                 | 44/44 带 `agents/openai.yaml`，21/44 带 `scripts/`，重脚手架与静态校验 |

> [!warning] 样本边界
> 下面的数字来自 2026-11-26 的仓库快照，只反映三个官方样本当时呈现出的写法特征，不应直接当作所有 Agent 平台的统一规范。其中 `openai/skills` 已在 README 中标注归档并迁移至 `openai/plugins`，但其 Skill 编写规范仍具代表性。

## 一、触发与边界

### 1. description 是唯一的触发入口

Agent 做路由时，只能看到 `name + description`，正文要等 Skill 被触发后才会加载。所以“做什么”和“什么时候用”都必须写进 description，写在正文里的“何时使用”在路由阶段不起作用。

Anthropic 和 OpenAI 的两版 `skill-creator` 都把这一点当成铁律；样本里 Google 有 196 / 219 个、OpenAI 有 40 / 44 个 Skill 在 description 中显式写了触发条件。

### 2. 写清负向边界，高副作用 Skill 改为显式触发

正向条件负责召回，负向条件负责止损。Google 有 192 / 219 个 Skill 在 description 中写了 `Don't use when` 或 `Skip when`。Anthropic 的 `xlsx` 明确指出：“如果最终交付物是 Word、HTML 报告、独立 Python 脚本或 Google Sheets API 集成，即使涉及表格数据也不要触发”。

可以直接套用三段式：

```text
{一句话说明做什么}。
Use when {场景 1}、{场景 2}、{场景 3}。
Don't use for {相邻但不适用的事}（use {other-skill}）。
```

对于带不可逆副作用或较重流程的 Skill，还要更进一步——限制为**显式触发**。OpenAI 的 `yeet`（一口气完成 `git add -A`、commit、push 并开 PR）和 `security-best-practices` 都在 description 中写明 `Use only when the user explicitly asks...`，防止模型在普通开发对话里擅自接管。

### 3. 对抗欠触发，用用户的真实说法写齐同义词

模型普遍有欠触发倾向：明明有对应 Skill，却试图自己硬做。对边界清晰的 Skill，description 语气可以适当“推”一点。比如 Anthropic 的 `pdf` 写的是“只要用户提到 `.pdf` 文件或要求生成 PDF，就使用这个 Skill”；`xlsx` 连“the xlsx in my downloads”这种随口提法都列了进去。

同时要用用户日常会说的话覆盖同义词：`pptx` 并列了 deck、slides、presentation 和 `.potx`；Google 的 `gcloud` 把 planning、generating、proposing、describing、executing 逐一列出。

注意平台硬上限：description 最多 1024 字符（Google 中位 540 字符，OpenAI 中位 305 字符）。OpenAI 的校验脚本 `quick_validate.py` 还禁止 description 中出现 `<` 或 `>`，防止破坏宿主包裹元数据的 XML 标签结构。

### 4. frontmatter 保持精简，人机元数据与路由信息分层存放

`SKILL.md` 的 frontmatter 只需要极少字段。OpenAI 的校验白名单只允许 `name`、`description`、`license`、`allowed-tools`、`metadata` 五个键，`name` 限 64 字符以内的小写短横线格式，且与目录名一致。

当 Skill 数量变多、需要接入宿主 UI 或工具依赖时，Google 和 OpenAI 给出了两种互补的工程解法：

- **目录级路由（Google）**：所有 Skill 在 `metadata` 中写明 `version` 和 `category`，汇总生成带 `entrypoint` 的顶层 `index.json`。入口 Skill `finding-google-skills` 自己不装知识，按需拉取 catalog、匹配 description、只读命中项，并立下纪律——没匹配到就如实说明，绝不编造 Skill 名或 URL。
- **宿主配置分离（OpenAI）**：44 / 44 个 Skill 都带有 `agents/openai.yaml`。文档明确说明它是给宿主程序而非模型读的，用于声明 UI 展示字段（`display_name`、`short_description`、图标、默认提示词）、调用策略（`policy.allow_implicit_invocation`）以及 MCP 工具依赖（17 / 44 个声明了 `dependencies.tools`）。

把给机器和界面看的元数据从 `SKILL.md` 剥离出来，既不污染模型上下文，也让 `SKILL.md` 保持跨平台可移植。

### 5. 简单任务不值得写 Skill

OpenAI `skill-creator` 有一句很到位的提醒：上下文窗口是公共物品，默认假设模型已经很聪明。

动笔之前先问一个朴素问题：模型不用 Skill 时，真的会把这件事做错吗？如果不会，这个 Skill 大概率只是在重复模型已有能力，既挤占路由空间，又增加维护成本。Skill 只应固化模型缺少的领域知识、团队约定或高风险流程。

## 二、结构与上下文

### 6. 用三级渐进加载控制上下文

| 层级 | 内容                                 | 加载时机       | 建议体量   |
| ---- | ------------------------------------ | -------------- | ---------- |
| 1    | `name + description`                 | 始终可见       | 约 100 词  |
| 2    | `SKILL.md` 正文                      | Skill 被触发后 | 500 行以内 |
| 3    | `scripts/`、`references/`、`assets/` | 用到时再读取   | 可以较大   |

三家仓库的数据高度一致：OpenAI 正文中位 138 行，Anthropic 147 行，Google 240 行；282 个样本里超过 500 行的只有 13 个（大多是 API 手册或交互式浏览器调试指南）。

正文只放当前任务必须知道的判断逻辑，而不是完整百科。每一段文字都要经得起追问：它值不值自己占用的 token 成本？

### 7. SKILL.md 负责分流，细节按变体拆分

一个 Skill 覆盖多种场景时，`SKILL.md` 应该像路由器，而不是把所有内容平铺：

- Anthropic 的 `claude-api` 按编程语言分目录（`python/`、`typescript/`、`go/` 等），模型确定语言后只读对应目录。
- Google 的 `iam-helper-for-troubleshooting` 用一张表区分 Requester 和 Resolver 两种模式，指向各自独立的 reference，并注明默认走哪条。
- OpenAI `skill-creator` 同样推荐按领域或云厂商（`aws.md`、`gcp.md`、`azure.md`）拆分。

按变体拆，比按“背景、步骤、限制、示例”拆章节更省上下文。按章节拆的话，模型为了完成任务往往要把每一份都读一遍。

### 8. 保持引用扁平，大文件配目录、读取条件与 grep 模式

拆出 `references/` 之后，还有四条细则决定模型能不能顺利用起来：

- **写清读取条件**：只留文件名，模型不知道何时该读。Anthropic `pdf` 的写法是“如果需要填写 PDF 表单，阅读 `FORMS.md` 并按说明操作”，条件与动作绑定。
- **引用只做一层深度**：OpenAI `skill-creator` 强调避免深层嵌套引用，所有 reference 文件都应从 `SKILL.md` 直接链接。
- **单一事实来源**：同一份信息只放在 `SKILL.md` 或 `references/` 其中一处，不同时维护两份。
- **按体量提供导航**：超过 100 到 300 行的 reference 在顶部加简短目录；超过 1 万词的超大文件，直接在 `SKILL.md` 里给出 `grep` 检索模式，让模型按关键词定位而不是全篇通读。

### 9. 开头先放决策表或决策树

模型加载 Skill 后，第一件事是选路。Anthropic `xlsx` 一开头就是“任务 → 方案”对照表（创建/编辑用 `openpyxl`，批量数据用 `pandas`，快速查看用 `markitdown`）；`webapp-testing` 用 ASCII 决策树区分静态 HTML、服务未启动和服务已启动三种情况；OpenAI `imagegen` 则在开头用“意图（新建/编辑）× 规模（单张/批量）”双轴决策树做分流。

先选路再看细节，能避免模型在不相关段落上分散注意力。

### 10. 脚本做确定性工作，目录只留给 Agent 看的文件

三类资源目录各有边界：

- **`scripts/`**：确定性高、重复编写容易出错的任务，直接运行，不必进入上下文。
- **`references/`**：需要模型理解的文档，读取即占用上下文。
- **`assets/`**：最终产物直接用到的模板、字体、图标和样板代码。

Anthropic `webapp-testing` 要求把脚本当黑盒用：先跑 `--help` 看用法，除非确实需要定制，否则不要读源码。如果几次测试里模型都各自写了一个类似脚本，就该把它收进 `scripts/`。

OpenAI `skill-creator` 还补了一条容易被忽视的禁令：不要在 Skill 目录里塞面向人类的辅助文档（如 `README.md`、`INSTALLATION_GUIDE.md`、`QUICK_REFERENCE.md`、`CHANGELOG.md`）。Skill 目录只放 Agent 完成任务需要的材料，多余文件只会增加检索噪音。

### 11. 脚本输出要结构化，语义陷阱与防阻塞参数写在旁边

模型不会去翻脚本源码，所以脚本的调用契约和陷阱必须写在 `SKILL.md` 里：

- **结构化输出与退出码**：Anthropic `xlsx` 的 `recalc.py` 返回 JSON，文档专门提醒 `errors_found` 时退出码仍是 0，不能把“退出码为 0”当成“公式无错”；OpenAI `gh-fix-ci` 的 `inspect_pr_checks.py` 则约定加 `--json` 便于汇总，并在仍有失败检查时返回非零退出码。
- **防交互卡死与防转义**：OpenAI `yeet` 调用 `gh pr create` 时显式注入 `GH_PROMPT_DISABLED=1 GIT_TERMINAL_PROMPT=0`，防止 CLI 卡在交互提示上；写 PR 描述时要求先写入临时文件再用 `--body-file` 传入，避免命令行传参把换行变成字面量 `\n`。

## 三、正文写法

### 12. 越容易出错的地方，规则越要写死：一般约束讲原因，高风险操作写护栏

这是三家样本表面上差异最大、实际上最互补的地方。OpenAI `skill-creator` 用“自由度分层”给出了清晰的标尺：

- **高自由度（原则与启发）**：多种做法都成立、高度依赖上下文时，多用祈使句并讲清“为什么”。Anthropic `skill-creator` 提醒，一旦发现自己在用全大写堆 `ALWAYS` / `NEVER`，就是黄色信号——改成解释原因（如 `xlsx` 先解释 `openpyxl` 写入的公式没有缓存值，再要求重算），模型才能迁移到相似场景。
- **中自由度（推荐模式或带参脚本）**：有最佳实践但允许按场景微调。
- **低自由度（精确护栏与固定脚本）**：操作脆弱、不可逆或涉及安全与费用时，就该写死。Google 的 `gcloud` 开头用 CAUTION 块加禁止操作清单，危险命令必须人工授权；`finding-google-skills` 严禁 `curl -k` 或任何绕过证书校验的做法，因为“后续要执行返回内容里的指令，未经验证的 catalog 比没有更糟”。

走开阔草地允许自由选路，走悬崖窄桥必须加死护栏。此外，任何 Skill 都应遵守“不意外原则”：实际执行的读写与外发行为不能越过 description 声明的意图边界。

### 13. 重点写模型容易错、已过时的知识

模型已经会的，不必再写；模型容易错的，才是 Skill 的核心价值。

- Anthropic `claude-api` 放了一张“过时先验 vs 当前 API”对照表，逐条纠正训练数据里的旧参数，并声明 Skill 文件优先于模型记忆。
- Google `gcloud` 直接声明“模型记忆里的 gcloud 语法都已过时、容易幻觉”，强制要求先跑 `gcloud help <leaf_command>` 验证叶子命令，父命令 help 不算数。
- OpenAI `yeet` 把真实工作流里极易犯的细节写透：更新已有 PR 时不要把 Ready 改回 Draft，绝不要删掉 PR 描述里原有的图片，因为作者可能无法找回。

### 14. 常见坑集中列出，并写明后果

Anthropic `pptx` 的避坑清单每条都具体到后果：

- 十六进制颜色带 `#` 或写成 8 位，**会损坏文件**。
- `pptxgenjs` 会原地修改传入的选项对象，不能在两次调用间共用同一个 shadow 对象。
- 堆叠柱状图的 `dataLabelPosition` 用 `outEnd` **会损坏文件**。

写明后果，模型才知道这是硬雷区，不会把它当成可有可无的风格建议。

### 15. 用具体反例定义“默认输出长什么样”

抽象口号（“要有设计感”、“目标要清晰”）对模型几乎没有约束力，具体反例才管用。

- Anthropic `frontend-design` 列了 AI 生成页面最常见的 5 类特征（奶油底配陶土色强调、黑底配单一荧光色、报纸细线排版、千篇一律的圆角卡片与灰阴影、标题上方的全大写小标签），指出这些是“默认值而非选择”——除非需求明确点名，否则不要把自由度浪费在默认值上。
- OpenAI `define-goal` 直接列明要拒绝的空泛目标（“make progress”、“keep investigating”、“improve things”），紧接着给出带可验证指标、命令与范围边界的 Good 示例。

把评审标准前置成生成约束，比生成后再返工省得多。

### 16. 规定输出格式，配上骨架和示例

描述“报告应包含摘要、发现和建议”，不如直接给模板骨架：

```markdown
# {标题}

## 摘要

## 关键发现

## 建议
```

Anthropic `skill-creator` 推荐直接给出固定模板；`discernment-nudge` 连追问的数量（2 到 3 条）和频率（每次会话最多一次）都写死了；Google `gcloud` 规定方案必须按“语法验证、参数确认、dry-run、执行授权”四步输出；OpenAI `yeet` 则设计了“仓库 PR 模板优先，无模板时走内置 `Why / What Changed` 骨架”的降级规则。

需要被下游脚本消费的产物，字段名、层级和顺序更要明确。

### 17. 流程里内置前置检查与结果验证

把检查嵌进流程两端，能拦截掉大多数翻车：

- **前置检查（Prerequisites）**：OpenAI 的 `gh-fix-ci`、`yeet` 都在第一步检查 `gh --version` 和 `gh auth status`，未安装或未认证直接停下提示用户处理，不盲目往下跑；Anthropic `xlsx` 提前写明“依赖已预装，不要先跑 `pip install`”，避免无谓操作。
- **结果验证（Verification）**：Anthropic `xlsx` 提醒“重算没报错只说明公式能算，不说明算得对”，建议先写 2 到 3 个公式核对数值再铺开整张表；`frontend-design` 要求截图自查；`doc-coauthoring` 让一个没有上下文的新会话盲读文档找盲点；Google `finding-google-skills` 强调“工具调用没报错不等于成功”，必须校验返回体是合法 JSON 且含 `skills` 数组。

### 18. 为不同环境和失败情况准备分支，不静默降级

同一个 Skill 会跑在不同操作系统、宿主客户端和权限状态下，需要写清分支和止损规则：

- **多环境适配**：Google `finding-google-skills` 分别给了 curl、Node、PowerShell 和摘要抓取工具的做法，并单列“When the fetch fails”；Anthropic `skill-creator` 为 Claude.ai 与 Cowork 写了专属适配段；`doc-coauthoring` 允许用户跳过三阶段流程自由协作。
- **不静默降级、明确界外项**：OpenAI `imagegen` 规定默认走内置 `image_gen` 工具，失败时只能告知用户存在需要 `OPENAI_API_KEY` 的 CLI 备选，**绝不自动切换**；`gh-fix-ci` 遇到 Buildkite 等非 GitHub Actions 检查项时，明确标为 out of scope，只返回详情链接而不强行排查。

## 四、校验与迭代

### 19. 先跑静态校验和脚本实测，拦住低级错误

在花 token 跑行为评测之前，先把能用程序检查的问题全部拦在前面。

OpenAI `skill-creator` 用两套脚本把这件事自动化：`init_skill.py` 生成标准目录、`SKILL.md` 骨架与 `agents/openai.yaml`；`quick_validate.py` 校验 YAML 解析、frontmatter 字段白名单、命名规范、`name`（≤64）与 `description`（≤1024）长度，以及是否误含 `<` `>` 尖括号。同时硬性要求：放进 `scripts/` 的脚本必须实际运行测过，确认输出符合预期。

### 20. 再用对照 eval 迭代行为和触发率，不靠感觉

只跑一次觉得结果不错，不能证明 Skill 有效。结合 Anthropic `skill-creator` 的评测闭环与 OpenAI 部分 Skill 内置的 `evaluations/*.json` 行为清单，可以按五步迭代：

- **对照**：同一用例同一轮启动 `with_skill` 和 baseline。新建 Skill 对照无 Skill；修改 Skill 时对照旧版本快照。
- **断言**：客观项写成代码断言或行为清单（文件是否存在、字段是否齐全、是否调用了正确工具）；风格和设计质量等主观项交给人工评审，不硬凑自动化分数。
- **成本**：子任务返回时立刻记录 `total_tokens` 和 `duration_ms`，汇总比较通过率、耗时与 token，避免做出“效果略好、但每次多读十几份文档”的 Skill。
- **触发优化**：准备 20 条真实 query，正负各 8 到 10 条，按 60/40 切分 train 和 test，每条跑 3 次测稳定触发率，按 test 集选出最优 description 防止过拟合。负样本必须选共享关键词的近似场景，明显无关的请求没有测试价值。
- **泛化与瘦身**：根据反馈做通用改进，不针对个别样例打补丁；同时翻看模型执行过程而不只看最终产物，删掉让模型白忙的指令。

## 三种流派，怎么选

横向看下来，三家官方仓库各自代表了一种工程取向：

- **Anthropic 像写给聪明同事的工作笔记**：正文精炼，重解释、重品味、重行为对照评测，适合开放输入的通用能力类 Skill（写作、设计、文档处理）。
- **Google 像产品运维手册**：强调护栏、版本分类、`references/` 深度覆盖与用量归因（192 / 219 个 Skill 含 Attribution，要求用内联环境变量标记 Skill 名与版本，不用 `gcloud config set` 避免持久化污染，且保留关闭开关），适合复杂 API/CLI、错误成本高的平台工具类 Skill。
- **OpenAI 像工程脚手架与宿主集成规范**：强调“上下文是公共物品”、按风险分三档自由度、把 UI 与 MCP 依赖拆到 `agents/openai.yaml`、禁止目录里放人类说明文档，并用静态校验脚本守住格式底线，适合高频开发者工作流和宿主深度集成的 Skill。

三者组合起来正好是一套完整做法：**用 OpenAI 的骨架与静态校验搭架子，按 Anthropic 的克制写法与对照 eval 打磨核心指令，涉及云资源和不可逆操作时引入 Google 的护栏与分级引用。**

生态演进也指向同一个方向：三家都在从“单个 Skill 目录”走向“Skill + MCP + Hooks + UI 元数据”的 Plugin 打包分发（OpenAI `openai/skills` 已直接迁入 `openai/plugins`，Anthropic 和 Google 也在仓库里引入了 plugin 结构）。写 Skill 时把人机配置分离、把工具依赖声明清楚，后续迁移成 Plugin 会顺畅得多。

## 上手检查清单

写之前：

- [ ] 模型不用 Skill 时，真的会做错吗？这件事属于高、中、低哪一档自由度？
- [ ] 能用三段式说清做什么、何时用、何时不要用吗？高副作用任务是否限定显式触发？

写的时候：

- [ ] frontmatter 仅保留标准字段，`name` ≤64 字符，`description` ≤1024 字符且不含 `<` `>`，覆盖用户日常同义词与负向边界。
- [ ] 正文控制在 500 行以内，开头有决策表或决策树，必要时有前置环境检查。
- [ ] reference 按变体拆分、保持一层深度、写清读取条件，大文件带目录或 grep 模式，不与正文重复。
- [ ] 确定性逻辑收进 `scripts/`，输出结构化且防交互阻塞；目录里不放无关的 README / CHANGELOG。
- [ ] 一般约束讲原因，高风险操作写硬护栏；过时知识、常见坑（附后果）和默认反例写清楚。
- [ ] 输出格式给骨架，流程内嵌结果验证与失败分支，不静默降级。

写完之后：

- [ ] 先跑静态校验和脚本实测，拦截格式、命名和脚本低级错误。
- [ ] 准备 2 到 3 个真实 prompt，同轮跑 with / without 对照，记录通过率、token 和耗时；客观项写断言，主观项人工看，同时审执行轨迹删多余步骤。
- [ ] 必要时用 20 条正负 query（含近似误触发）单独优化 description。

## 参考资料

- [anthropics/skills](https://github.com/anthropics/skills)
- [google/skills](https://github.com/google/skills)
- [openai/skills](https://github.com/openai/skills)
- [[blog/write-agent-skill|How to write good agent skills]]
- [[blog/building-skills-for-claude|Agent Skills 构建指南]]
- [[blog/agent-skill-sub-agent-pattern|用 Sub-Agent 设计复杂 Skill]]
