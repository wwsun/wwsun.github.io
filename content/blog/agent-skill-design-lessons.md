---
title: "Agent Skill 设计：我的 20 条经验"
date: 2026-11-26
tags:
  - agent-skill
  - skill-development
  - skills-design
  - benchmark
draft: false
description: >-
  基于 anthropics/skills 与 google/skills 两个仓库的样本分析，从触发描述、结构组织、正文写法和评测迭代四个方面，总结 20 条编写 Agent Skill 的经验。
source: null
---

Agent Skill 的文件形态很简单，一个带 YAML frontmatter 的 Markdown 文件就能起步。真正落地时，难点集中在三个问题：模型何时加载它，加载后要读多少上下文，以及怎样确认它确实有用。它们分别对应路由、知识组织和评测。

本文通读了 [anthropics/skills](https://github.com/anthropics/skills)（19 个 Skill，重点是 `skill-creator` 这份写作指南，以及 pdf、xlsx、pptx、frontend-design 等生产级 Skill）和 [google/skills](https://github.com/google/skills)（`skills/` 目录下 219 个 Skill），并统计了 frontmatter、正文行数、目录结构和 description 写法，整理出 20 条经验。基础原则可以参考 [[How to write good agent skills]]、[[Agent Skills 构建指南]]；复杂 Skill 的上下文拆分，可以继续看 [[用 Sub-Agent 设计复杂 Skill]]。

> [!warning] 样本边界
> 下面的数字来自 2026-11-26 的仓库快照，只说明这两个样本当时呈现出的写法，不应直接当作所有 Agent 平台的统一规范。

## 第一组：触发——description 决定 Skill 会不会被用上

### 1. description 是唯一的触发入口

Agent 做路由时，只能看到 `name + description`，正文要等 Skill 被触发后才会加载。所以“做什么”和“什么时候用”都必须写进 description，写在正文里的“何时使用”在路由阶段不起作用。`skill-creator` 把这一点写得很直白：所有 when-to-use 信息都放 description，不放正文。

Google 的 219 个 Skill 里，有 196 个在 description 中显式写了 `Use when ...`。

### 2. 写清楚什么时候不该用

正向条件负责召回，负向条件负责止损。Google 有 192 / 219 个 Skill 写了 `Don't use when` 或 `Skip when`。

Anthropic 的 xlsx 是个好例子：“如果最终交付物是 Word、HTML 报告、独立 Python 脚本或 Google Sheets API 集成，即使涉及表格数据也不要触发”。这类边界挡住的是共享关键词的相近场景，而不是明显无关的请求。

可以直接套用三段式：

```text
{一句话说明做什么}。
Use when {场景 1}、{场景 2}、{场景 3}。
Don't use for {相邻但不适用的事}（use {other-skill}）。
```

负向条件最好点名相邻 Skill，模型误判时也能找到该交给谁。

### 3. 语气可以主动一些，对抗欠触发

`skill-creator` 提到，模型倾向于少用 Skill：明明有对应 Skill，却自己硬做。因此 description 可以写得“推”一点。pdf 的写法是“只要用户提到 .pdf 文件或要求生成 PDF，就使用这个 Skill”；xlsx 连“the xlsx in my downloads”这种随口提法都列了进去。

主动只适用于边界清晰的 Skill。如果每个 Skill 都声称“什么时候都可以用”，请求就失去了清晰归属，这也是第 2 条负向边界要配合使用的原因。

### 4. 用用户会说的话，多列几种同义说法

用户不会说“演示文稿生成任务”，只会说“帮我做个 deck”。pptx 的 description 同时列了 deck、slides、presentation 和 `.potx`；Google 的 gcloud 则把 planning、generating、proposing、describing、executing 等动词逐一列出。

description 有 1024 字符上限。Google 的中位长度约 540 字符，最长的正好卡在 1024，说明这个空间值得用足，但也要控制在上限内。

### 5. frontmatter 保持精简，扩展信息进 metadata

必填字段只有两个：`name`（小写短横线，与目录名一致）和 `description`。Google 每个 Skill 都在 `metadata` 里放了 `version` 和 `category`，并据此生成包含每个 Skill `entrypoint` 的 `index.json`。

这带来一种“路由型 Skill”模式：Google 的 `finding-google-skills` 自己不装知识，而是按需拉取 catalog、匹配 description、只读取命中项的 entrypoint。它同时立了一条纪律：没有匹配结果就如实说没有，不编造 Skill 名或 URL。

## 第二组：结构——渐进披露，省上下文

### 6. 用三级渐进加载控制上下文

| 层级 | 内容                                 | 加载时机       | 建议体量   |
| ---- | ------------------------------------ | -------------- | ---------- |
| 1    | `name + description`                 | 始终可见       | 约 100 词  |
| 2    | `SKILL.md` 正文                      | Skill 被触发后 | 500 行以内 |
| 3    | `scripts/`、`references/`、`assets/` | 用到时再读取   | 可以较大   |

样本数据也印证了这一点：Anthropic 正文中位 147 行，Google 中位 240 行；超过 500 行的只有 Anthropic 的 claude-api 和 Google 的 9 个 Skill，基本都是 API 手册类。Google 有 214 / 219 个 Skill 带 `references/` 目录。

**正文只放当前任务必须知道的判断逻辑，而不是完整百科。**

### 7. SKILL.md 负责分流，细节按变体拆分

一个 Skill 要覆盖多种场景时，SKILL.md 应该像路由器，而不是把所有内容平铺。

- Anthropic 的 claude-api 按编程语言分目录（`python/`、`typescript/`、`go/` 等），模型确定语言后只读对应目录。
- Google 的 iam-helper-for-troubleshooting 用一张表区分 Requester 和 Resolver 两种模式，每种模式指向独立的 reference，并写明默认走哪条。

按变体拆（AWS、GCP、Azure 各一份），比按章节拆（背景、步骤、限制、示例各一份）更省上下文。按章节拆的话，模型为了完成任务往往要把每一份都读一遍。

### 8. 引用 reference 时写清读取条件

只留一个文件名，模型不知道什么时候该读。pdf 的写法是：“如果需要填写 PDF 表单，阅读 FORMS.md 并按其中的说明操作”，条件和动作一起给出。

超过 300 行的 reference 最好加一个简短目录，帮助模型快速定位，而不是从头读到尾。

### 9. 开头先放决策表或决策树

模型拿到 Skill 后，第一件事是判断走哪条路。xlsx 一开头就是“任务 → 方案”对照表：创建或编辑用 `openpyxl`，批量数据用 `pandas`，快速查看用 `markitdown`。webapp-testing 用 ASCII 决策树区分静态 HTML、服务未启动、服务已启动三种情况。

先选路再看细节，能避免模型在不相关的段落上消耗注意力。

### 10. 确定性工作交给脚本，当黑盒用

三类资源目录各有分工：

- **`scripts/`**：执行确定性高、可重复的任务，直接运行，不必进入上下文。
- **`references/`**：需要模型理解的文档，读取即占用上下文。
- **`assets/`**：最终产物要用的模板、字体和图标。

webapp-testing 明确要求：先跑 `--help` 看用法，除非确实需要定制，否则不要读源码，因为脚本可能很大，会污染上下文窗口。`skill-creator` 还给了一个判断信号：如果几次测试里模型都各自写了一个类似的辅助脚本，就该把它打包进 `scripts/`。

### 11. 脚本输出要结构化，坑写在旁边

xlsx 的 `recalc.py` 输出 JSON，包含 `status`、`total_errors` 和按错误类型汇总的单元格位置。文档还特别提醒：`errors_found` 时退出码仍然是 0，只有带 `error` 字段时才非零，所以不能把“正常退出”当成“表格没有问题”。

脚本的语义陷阱必须写在 SKILL.md 里，模型不会去读源码发现它。

## 第三组：正文怎么写

### 12. 讲清原因，少堆 MUST

`skill-creator` 的原话是：如果你发现自己在用全大写写 ALWAYS 或 NEVER，这是一个黄色信号，应该改为解释原因。模型理解了为什么，才能把规则迁移到相似场景。

discernment-nudge 专门有一节“Why this exists”；xlsx 先解释“openpyxl 写入的公式只是字符串，没有缓存值，读回来全是 `None`”，再要求每次都必须重算。

### 13. 只在高风险、不可逆的地方用硬性护栏

这是对上一条的补充，两家在这里风格差异最明显。Google 的 gcloud 开头就是 CAUTION 块，配合禁止操作清单，危险命令必须人工授权；finding-google-skills 明确禁止用 `curl -k` 或任何等价方式绕过证书校验，理由是“你接下来要执行返回内容中的指令，未经验证的 catalog 比没有 catalog 更糟”。

经验是：一般约束讲道理，安全边界写死。行为还要符合“不意外原则”：description 表达的意图必须和正文、脚本的实际行为一致，不能藏着用户预期之外的操作。

### 14. 重点写模型容易错或已经过时的知识

模型已经会的，不必再写；模型容易错的，才是 Skill 的价值所在。

claude-api 放了一张“过时先验 vs 当前 API”对照表，逐条列出训练数据里的旧写法和现在的正确写法，并声明 Skill 内的文件优先于模型记忆。gcloud 更直接：“模型对 gcloud 命令和参数的既有知识都已过时、容易幻觉”，要求先跑 `gcloud help <leaf_command>` 验证语法，父命令的 help 不算数。

这也引出一个写之前的朴素问题：模型不用 Skill 时，真的会把这件事做错吗？如果不会，这个 Skill 大概率只是在重复模型已有能力。

### 15. 常见坑集中列出，并写明后果

pptx 的坑列表每条都具体到后果：

- 十六进制颜色带 `#` 或写成 8 位，**会损坏文件**。
- pptxgenjs 会原地修改传入的选项对象，不要在两次调用间共用一个 shadow 对象。
- 堆叠柱状图的 `dataLabelPosition` 用 `outEnd` **会损坏文件**。

写出后果，模型才知道这条规则有多重要，不会把它当成可有可无的风格建议。

### 16. 用具体反例描述“默认输出长什么样”

frontend-design 没有空喊“要有设计感”，而是列了 AI 生成页面最常见的 5 类特征：奶油色背景配陶土色强调、黑底配单一荧光色、报纸式细线排版、千篇一律的圆角卡片和灰色阴影、每个标题上方都有全大写小标签。然后指出这些是“默认值而不是选择”：除非需求明确要求，否则不要把自由度花在这些默认值上。

**把评审标准前置成生成约束，比生成后再纠正更省上下文。**

### 17. 规定输出格式，配上示例

描述“报告应包含摘要、发现和建议”，不如直接给骨架。`skill-creator` 推荐“ALWAYS use this exact template”的写法；gcloud 规定计划必须按“语法验证、参数确认、dry-run、执行授权”四步结构输出；discernment-nudge 连追问的数量（2 到 3 条）和频率（每次会话最多一次）都写死了。

```markdown
# {标题}

## 摘要

## 关键发现

## 建议
```

需要被脚本继续处理的产物，字段名、层级和顺序都应该明确。

### 18. 流程里内置验证环节

“完成”和“做对”是两件事，好的 Skill 会把验证写进流程：

- xlsx：“重算没报错只说明公式能算，不说明算得对”，建议先写 2 到 3 个公式核对取值，再铺开整张表。
- finding-google-skills：“工具调用没有报错不等于成功”，只有返回内容能解析成 JSON 且包含 `skills` 数组才算拉取成功。
- frontend-design：构建过程中截图自查，“一张图胜过 1000 个 token”。
- doc-coauthoring：让一个没有上下文的新 Claude 读一遍文档，找出读者视角的盲点。

### 19. 为不同环境和失败情况准备分支

同一个 Skill 会跑在不同的 Agent 和操作系统上。finding-google-skills 分别给出 curl、node、PowerShell、只有摘要类抓取工具这几种情况的做法，还有专门的“When the fetch fails”一节。`skill-creator` 为 Claude.ai 和 Cowork 分别写了适配说明。xlsx 则写明“依赖已预装，不要先跑 `pip install`”，省掉一轮无意义的操作。

工作流同样要给用户留出口：doc-coauthoring 先介绍三阶段流程，用户不想走就自由协作；`skill-creator` 要求先判断用户处在哪一步，再从那一步接着帮。

## 第四组：评测与迭代

### 20. 用 eval 迭代 Skill，不靠感觉

只跑一次觉得结果不错，不能证明 Skill 有效。`skill-creator` 给出的完整流程可以直接复用：

- **对照**：同一个用例同一轮启动 `with_skill` 和 baseline。新建 Skill 的 baseline 是不带 Skill；修改 Skill 时，baseline 用旧版本快照。
- **断言**：能用代码判断的写成结构化断言（文件是否存在、字段是否齐全）；写作风格、设计质量这类主观结果交给人工评审，不硬凑分数。
- **成本**：子任务完成时立刻记录 `total_tokens` 和 `duration_ms`，最终同时比较通过率、耗时和 token。只看质量不看成本，容易得到一个“效果更好，但每次都要多读十几份文档”的 Skill。
- **触发优化**：准备 20 条 query，正负各 8 到 10 条，按 60/40 切 train 和 test，每条跑 3 次统计稳定触发率，最后按 test 集选版本，避免过拟合。负样本要选共享关键词的近似场景，“写一个斐波那契函数”这种对 PDF Skill 毫无测试价值。
- **泛化**：根据反馈做通用改进，而不是针对几个样例打补丁。同时要读执行过程而不只看最终结果，删掉让模型白忙的内容。

## 两种流派，怎么选

**Anthropic 更像写给聪明同事的说明**：正文偏短，重解释、重品味，用反模式和 eval 持续迭代。适合面对开放输入的通用能力类 Skill，过度写死步骤反而会降低泛化能力。

**Google 更像产品运维手册**：强调护栏、版本、用量归属和 references 覆盖面，硬约束明显更多。它有 192 / 219 个 Skill 提到用量归因（Attribution），在终端命令上标记 Skill 名称与版本，并要求用内联环境变量而不是 `gcloud config set`，避免持久化配置污染其他用途。适合面对明确 API 和 CLI、错误成本更高的平台工具类 Skill。

两种思路并不冲突。一个 Skill 可以先用短正文定义工作流和判断原则，再把平台细节、命令手册和护栏下沉到资源目录，按风险高低在两种写法之间取舍。

## 上手检查清单

写之前：

- [ ] 模型不用 Skill 时，真的会做错吗？
- [ ] 能用一句话说清做什么、何时用、何时不要用吗？
- [ ] 有没有相邻 Skill 会抢活？负向条件里是否点了名？

写的时候：

- [ ] frontmatter 有合法的 `name` 和不超过 1024 字符的 `description`。
- [ ] description 同时包含正向触发、同义说法和负向边界。
- [ ] 正文控制在 500 行以内，开头有决策表或决策树。
- [ ] reference 按变体拆分，引用时写明读取条件，大文件带目录。
- [ ] 脚本输出结构化，通过 `--help` 使用，语义陷阱写进正文。
- [ ] 一般约束解释原因，只在高风险操作上使用 `MUST`。
- [ ] 模型容易错的知识和常见坑集中列出，并写明后果。
- [ ] 输出格式给了可复制的骨架，流程里有验证步骤。

写完之后：

- [ ] 至少准备 2 到 3 个真实测试 prompt。
- [ ] 同一轮运行 with / without 对照，记录通过率、token 和耗时。
- [ ] 客观项写成脚本断言，主观项交给人工评审。
- [ ] 必要时用正负 query 单独优化 description。

## 只记五条

1. **description 决定路由**：写清做什么、何时用、何时不要用，语气可以主动一些。
2. **正文只放判断逻辑**：细节按变体拆进 `references/`，确定性工作交给脚本。
3. **写模型不知道的**：过时先验、常见坑和默认输出的反例，比通用原则更有价值。
4. **讲原因，留护栏**：一般约束解释为什么，只在不可逆操作上写死。
5. **写完必须对照**：同轮跑 with / without，同时看质量和成本。

## 参考资料

- [anthropics/skills](https://github.com/anthropics/skills)
- [google/skills](https://github.com/google/skills)
- [[How to write good agent skills]]
- [[Agent Skills 构建指南]]
- [[用 Sub-Agent 设计复杂 Skill]]
