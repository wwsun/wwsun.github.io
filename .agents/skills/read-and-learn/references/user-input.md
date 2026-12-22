# 宿主用户输入适配

仅在需求有多个合理答案、必须由用户选择时读取本文件。`read-and-learn` 用它处理归档模式、Notes 信息图和可选的英语复盘入口。

## 共同约束

- 一次只问一个问题，使用单选。
- 提供 2-3 个互斥选项，推荐项放第一位。
- 推荐项 label 末尾统一写 `(Recommended)`，不要使用 emoji。
- 支持 `header` 的 picker 将它控制在 12 个字符以内。
- 不在选项里添加「其他」；由宿主自行提供自由输入。
- 用户回答前不得创建、覆盖或删除文件。
- 工具调用失败或当前模式不允许时，只降级一次，不得连续尝试其他 picker。
- 用户取消或未回答时停止流程，不得自行推断选择。
- 不同 picker 的参数结构不同，按工具说明传参，不要混用 Claude 与 Codex 的 JSON 格式。

## 适配顺序

按当前实际可调用能力选择第一个可用方案：

1. Claude Code 暴露 `AskUserQuestion` 时，使用 Claude 格式。
2. Codex 暴露 `request_option_picker` 时，使用 Codex choice picker 格式。普通对话应优先使用它。
3. Codex Plan mode 暴露 `request_user_input` 且当前模式允许调用时，使用 Codex 结构化问题格式。
4. 以上工具都不可用时，用普通文本提出一条简短澄清并等待回复。

按实际可用工具选择。`request_option_picker` 通常可在 Codex 普通对话中使用。`request_user_input` 仅在 Plan mode 可用。两者都可用时，优先使用 `request_option_picker`。

## 归档模式问题

两个选项的语义固定为：

- 问题：`这篇资料要如何归档？`
- Header：`归档模式`（仅用于支持该字段的 picker）
- 选项 A：`极简概念笔记`
  - 说明：`归档到 content/notes/，300-800 字大白话或架构图，讲清问题、机制与边界`
- 选项 B：`全文双语剪藏`
  - 说明：`归档到 content/clippings/，包含术语表与逐段对照`

根据资料特征决定推荐项，把推荐项放到第一位并追加 `(Recommended)`，另一个选项不加后缀。新概念介绍、架构设计、工程方案、系统提示词或配置清单通常推荐 `notes`；观点鲜明的英文长文、散文随笔通常推荐 `clippings`。下面的 JSON 示例以 `notes` 为推荐项。

### Claude Code

```json
{
  "questions": [
    {
      "question": "这篇资料要如何归档？",
      "header": "归档模式",
      "options": [
        {
          "label": "极简概念笔记 (Recommended)",
          "description": "归档到 content/notes/，300-800 字大白话或架构图，讲清问题、机制与边界"
        },
        {
          "label": "全文双语剪藏",
          "description": "归档到 content/clippings/，包含术语表与逐段对照"
        }
      ],
      "multiSelect": false
    }
  ]
}
```

Claude 每次调用支持 1-4 个问题、每题 2-4 个选项；这里只使用一个问题和两个选项，保持各宿主的选择语义一致。

### Codex `request_option_picker`

```json
{
  "question": "这篇资料要如何归档？",
  "options": [
    {
      "label": "极简概念笔记 (Recommended)",
      "description": "归档到 content/notes/，300-800 字大白话或架构图，讲清问题、机制与边界"
    },
    {
      "label": "全文双语剪藏",
      "description": "归档到 content/clippings/，包含术语表与逐段对照"
    }
  ],
  "allowMultiple": false,
  "submitLabel": "确认"
}
```

调用一次 `request_option_picker`，只传它支持的字段。单选归档模式时设置 `allowMultiple: false`。用户选择后按返回的选项继续；用户取消或未回答时停止流程。

### Codex Plan mode `request_user_input`

仅在 Plan mode 且 `request_option_picker` 不可用时使用：

```json
{
  "questions": [
    {
      "id": "archive_mode",
      "header": "归档模式",
      "question": "这篇资料要如何归档？",
      "options": [
        {
          "label": "极简概念笔记 (Recommended)",
          "description": "归档到 content/notes/，300-800 字大白话或架构图，讲清问题、机制与边界"
        },
        {
          "label": "全文双语剪藏",
          "description": "归档到 content/clippings/，包含术语表与逐段对照"
        }
      ]
    }
  ]
}
```

Codex 每次调用支持 1-3 个问题、每题 2-3 个选项。不要传 `multiSelect`；客户端会自行补充自由输入入口。

### 文本降级

没有可用 picker 时，只发一条澄清：

```text
请明确归档到 content/notes/ 还是 content/clippings/；收到回复前我不会写入文件。
```

## Notes 信息图选择

- 问题用「这篇笔记要配一张专业信息图吗？」。支持 `header` 时用「配图选择」，需要 `id` 时用 `notes_infographic`。
- 「配一张专业信息图」的说明写明图会呈现的具体关系或取舍。
- 「直接归档」的说明写明会采用的表达方式，例如用三行小表说明各层的职责和复用方式。
- 根据这篇笔记的理解成本给出推荐，收益接近时推荐「直接归档」。没有可用 picker 时，在会话里给出同样的两个选项并等待回复。

## 英语复盘入口

归档完成后，可用同一 adapter 询问：

- 问题：`归档已完成，要现在进入英语复盘吗？`
- Header：`英语复盘`
- 选项 1：`开始复盘 (Recommended)`
  - 说明：`用 5-8 个短语和 3-6 个要点做约 10 分钟轻量练习`
- 选项 2：`跳过`
  - 说明：`结束本次流程，不追加任何内容`

用户选择「开始复盘」后才进入 B.7。用户跳过或未回答时直接收尾。

## 能力边界

choice picker 不是权限审批器：

| 操作                                 | 正确入口                                                                         |
| ------------------------------------ | -------------------------------------------------------------------------------- |
| 选择 `notes` / `clippings`           | `AskUserQuestion`、`request_option_picker`，或 Plan mode 的 `request_user_input` |
| 选择 Notes 是否配信息图              | `AskUserQuestion`、`request_option_picker`，或 Plan mode 的 `request_user_input` |
| 选择是否开始英语复盘                 | `AskUserQuestion`、`request_option_picker`，或 Plan mode 的 `request_user_input` |
| Claude Code 计划批准                 | `ExitPlanMode`                                                                   |
| Claude Code 工具权限                 | `canUseTool` 或宿主 permission UI                                                |
| Codex 命令、文件或网络权限           | Codex 自身 approval UI                                                           |
| 覆盖已有文件、删除文件、追加复盘落盘 | 宿主 approval，或用户明确文本确认                                                |

不得用 `request_option_picker` 或 `request_user_input` 请求 permission-related confirmation。不得用 `AskUserQuestion` 代替 Claude Code 的计划批准或工具权限流程。
