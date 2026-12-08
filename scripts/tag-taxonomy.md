# 标签类目表

标签系统收敛为 51 个稳定类目：白名单见 `content/tags.json`，上限与存量债务见 `tag-policy.json`。
新笔记只能从类目表里挑 2–4 个；确需新标签时先合并或退役旧类目，再运行 `npm run sync-tags` 登记。

## 类目

| 类目                   | 篇数 |
| ---------------------- | ---: |
| `clippings`            |  139 |
| `agent`                |   92 |
| `llm`                  |   59 |
| `claude-code`          |   54 |
| `software-engineering` |   43 |
| `ai-coding`            |   41 |
| `learning`             |   35 |
| `ai`                   |   34 |
| `prompt-engineering`   |   33 |
| `dev-tools`            |   29 |
| `skills`               |   27 |
| `anthropic`            |   22 |
| `cli`                  |   22 |
| `frontend`             |   20 |
| `workflow`             |   19 |
| `javascript`           |   18 |
| `codex`                |   16 |
| `reasoning`            |   16 |
| `security`             |   16 |
| `benchmark`            |   15 |
| `macos`                |   14 |
| `architecture`         |   13 |
| `design`               |   13 |
| `google`               |   12 |
| `agent-sdk`            |   10 |
| `devops`               |   10 |
| `context-engineering`  |    9 |
| `github`               |    9 |
| `writing`              |    9 |
| `economics`            |    8 |
| `git`                  |    7 |
| `open-source`          |    7 |
| `openai`               |    7 |
| `productivity`         |    7 |
| `tech-industry`        |    7 |
| `vercel`               |    7 |
| `finance`              |    6 |
| `network`              |    6 |
| `career`               |    5 |
| `copilot`              |    5 |
| `linux`                |    5 |
| `mcp`                  |    5 |
| `api`                  |    4 |
| `code-review`          |    4 |
| `container`            |    4 |
| `performance`          |    4 |
| `translation`          |    3 |
| `policy`               |    2 |
| `about`                |    1 |
| `hardware`             |    1 |
| `parenting`            |    1 |

## 折叠明细

旧标签到类目的对应关系，用于解释历史笔记为什么是现在这套标签；新笔记不要再用左侧的细分词。

- `agent` ← `agent-architecture`、`agent-framework`、`agent-loop`、`agent-plugin`、`agentic-ai`、`ai-agent`、`autonomous-systems`、`deep-agents`、`eve`、`execution-boundaries`、`factory`、`gui-agent`、`harness`、`hermes-agent`、`langchain`、`langgraph`、`mem0`、`memory`、`orchestration`、`parallel-computing`、`rlm`、`sandbox`、`slack-bot`、`subagents`、`tool-use`

- `llm` ← `ai-model`、`billing`、`claude-opus`、`cost-management`、`cost-optimization`、`deepseek`、`glm`、`glm-5`、`gpt`、`gpt-4`、`gpt-5`、`kimi-k3`、`mimo`、`model-release`、`multimodal`、`nlp`、`rlhf`、`stream`、`token-optimization`、`training`、`usage-based`、`ai-credits`、`xiaomi`

- `claude-code` ← `artifacts`

- `software-engineering` ← `assembly`、`best-practices`、`coding`、`desktop`、`engineering`、`engineering-culture`、`framework`、`fullstack`、`java`、`jdk`、`legacy-code`、`monorepo`、`over-engineering`、`patterns`、`programming`、`python`、`refactoring`、`retro-computing`、`rust`、`software-development`、`tdd`、`wasm`

- `ai-coding` ← `ai-coding-agent`、`ai-assisted-coding`、`coding-agent`、`cursor`、`lovable`、`openclaw`、`opencode`、`rork-max`、`v0`、`vibe-coding`、`vibe-engineering`

- `learning` ← `course`、`learning-science`、`reading`、`reading-note`、`research`、`roadmap`、`tutorial`

- `ai` ← `ai-engineering`、`ai-infrastructure`、`ai-paper-review`、`ai-tools`、`ai-workflow`、`cognitive-psychology`、`decision-making`、`frontier-labs`、`scaling`、`system-one`、`watermark`

- `prompt-engineering` ← `prompt`、`prompting`、`agents-md`

- `dev-tools` ← `config`、`configuration`、`conversion`、`curl`、`developer-experience`、`developer-tools`、`diagram`、`ffmpeg`、`imagemagick`、`librsvg`、`mermaid`、`obsidian`、`png`、`quartz`、`search`、`sdkman`、`setup`、`svg`、`tooling`、`tools`、`troubleshooting`、`video`、`vscode`

- `skills` ← `agent-skill`、`claude-skills`、`gstack`、`matt-pocock`、`skill-development`、`skills-design`、`superpowers`

- `anthropic` ← `claude`、`claude-cowork`、`claude-desktop`

- `cli` ← `commands`、`reference`、`shell`、`zsh`

- `frontend` ← `accessibility`、`angular`、`baseline`、`browser-api`、`chrome`、`css`、`google-chrome`、`html`、`htmx`、`hyperscript`、`json-render`、`modern-web-guidance`、`nextjs`、`react`、`react-server-components`、`tailwindcss`、`web`、`web-development`、`web-platform`

- `workflow` ← `agentic-workflow`、`goal`、`methodology`、`plans-md`、`sdd`、`sdlc`

- `javascript` ← `bun`、`deno`、`nodejs`、`npm`、`pnpm`、`typescript`

- `reasoning` ← `reasoning-models`、`effort`、`inference-scaling`、`rlvr`、`thinking`

- `security` ← `ai-safety`、`alignment`、`authentication`、`oauth2`、`permissions`、`safety`

- `benchmark` ← `ai-comparison`、`ai-model-comparison`、`comparison`、`llm-benchmark`

- `macos` ← `app-store`、`ghostty`、`ios`、`status-seed`、`type-post`

- `architecture` ← `data-architecture`、`data-contracts`、`domain-modeling`、`graph-engineering`、`semantic-layer`、`software-architecture`、`system-design`

- `design` ← `ai-art`、`ai-design`、`ai-ui`、`codepen`、`figma`、`ppt`、`style`、`uiux`、`visualization`

- `google` ← `google-ai`、`google-antigravity`、`antigravity`、`gemini`、`notebooklm`

- `agent-sdk` ← `claude-agent-sdk`、`sdk`、`session-storage`、`sessions`

- `devops` ← `automation`、`cloudflare`、`nginx`

- `context-engineering` ← `cont3xt`

- `github` ← `repository`

- `writing` ← `blog`、`index`、`markdown`、`note`、`syntax`、`wiki`

- `economics` ← `ai-economics`、`analysis-framework`、`economic-indicators`、`inflation`、`macro-economy`、`market-crash`

- `git` ← `commit-message`、`convention`、`git-worktree`、`version-control`

- `open-source` ← `open-source-ai`

- `productivity` ← `cheatsheet`、`checklist`、`faq`、`flow`、`guide`、`tips`

- `tech-industry` ← `chip-manufacturing`、`china-ai`、`geopolitical`、`semiconductor`

- `finance` ← `financial`、`investing`、`portfolio-tracking`、`risk-management`、`subscription`

- `network` ← `clash`、`proxy`、`ssh`、`vpn`

- `career` ← `communication`、`junior-developers`、`layoffs`、`management`、`programming-jobs`、`reporting`、`soft-skills`、`work`

- `copilot` ← `github-copilot`、`autopilot`

- `api` ← `http`

- `code-review` ← `ai-code-review`、`greptile`

- `container` ← `colima`、`docker`、`kubernetes`、`podman`、`rancher`

- `performance` ← `bundle-size`

- `policy` ← `ai-regulation`

- `hardware` ← `displayport`、`hdmi`
