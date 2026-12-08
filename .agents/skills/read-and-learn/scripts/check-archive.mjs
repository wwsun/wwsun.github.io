#!/usr/bin/env node
// read-and-learn 归档文件静态校验（零依赖，Node >= 22）
//
// 用法：
//   node check-archive.mjs content/notes/<slug>.md
//   node check-archive.mjs content/clippings/<slug>.md
//   node check-archive.mjs --skill [path/to/SKILL.md]
//
// 输出 JSON：{ ok, errors, warnings, stats }。
// 退出码 0 表示没有 errors；warnings 仍可能存在，必须看 JSON 才能判断内容质量。

import { existsSync, readFileSync } from "node:fs"
import { basename, dirname, join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const MAX_DESCRIPTION = 1024
const MAX_TAGS = 4
const NOTE_CHARS = { min: 200, idealMin: 300, idealMax: 800, max: 1500 }
const GLOSSARY_ROWS = { min: 5, max: 20 }
const EMOJI = /\p{Extended_Pictographic}/u
const CLIPPING_EMOJI_ALLOWED = new Set(["📝", "📋", "📖"])
const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function issue(list, message) {
  list.push(message)
}

function parseFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!match) return { raw: null, body: text }
  return { raw: match[1], body: text.slice(match[0].length) }
}

function field(raw, key) {
  if (!raw) return null
  const line = raw.match(new RegExp(`^${key}:\\s*(\\||>)?\\s*(.*)$`, "m"))
  if (!line) return null
  if (!line[1]) return line[2].trim().replace(/^["']|["']$/g, "")
  const start = raw.indexOf(line[0]) + line[0].length
  const collected = []
  let started = false
  for (const next of raw.slice(start).split(/\r?\n/)) {
    if (/^\s+\S/.test(next)) {
      collected.push(next.trim())
      started = true
    } else if (!next.trim()) {
      if (started) collected.push("")
    } else {
      break
    }
  }
  return collected.join(" ").replace(/\s+/g, " ").trim()
}

function tags(raw) {
  if (!raw) return []
  const inline = raw.match(/^tags:\s*\[(.*)\]\s*$/m)
  if (inline) {
    return inline[1]
      .split(",")
      .map((item) => item.trim().replace(/^["']|["']$/g, ""))
      .filter(Boolean)
  }
  const block = raw.match(/^tags:\s*\n((?:\s+-.*\r?\n?)+)/m)
  if (!block) return []
  return block[1]
    .split(/\r?\n/)
    .map((line) =>
      line
        .replace(/^\s*-\s*/, "")
        .trim()
        .replace(/^["']|["']$/g, ""),
    )
    .filter(Boolean)
}

function stripFences(body) {
  return body.replace(/```[\s\S]*?```/g, "").replace(/~~~[\s\S]*?~~~/g, "")
}

function plainText(body) {
  return stripFences(body)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/`[^`]*`/g, "")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/[*_~]/g, "")
    .replace(/\s+/g, "")
}

function paragraphs(body) {
  return stripFences(body)
    .split(/\n{2,}/)
    .map((para) => para.trim())
    .filter(
      (para) =>
        para &&
        !para.startsWith("#") &&
        !para.startsWith(">") &&
        !para.startsWith("|") &&
        !para.startsWith("---") &&
        !/^!\[[^\]]*\]\([^)]*\)$/.test(para),
    )
}

function hasHeading(body, keyword) {
  return new RegExp(`^##\\s+.*${keyword}`, "m").test(body)
}

function checkMermaid(body, errors, warnings) {
  const fences = [...body.matchAll(/```mermaid\s*\r?\n([\s\S]*?)```/g)]
  if (!fences.length) return 0

  fences.forEach(([, chart], index) => {
    if (
      !/^\s*(flowchart|graph|sequenceDiagram|stateDiagram|classDiagram|erDiagram|mindmap|timeline)/m.test(
        chart,
      )
    ) {
      issue(errors, `Mermaid 第 ${index + 1} 块缺少合法的图表类型声明`)
    }
    for (const line of chart.split(/\r?\n/)) {
      if (/^\s*%%/.test(line)) continue
      for (const shape of ["\\[", "\\(", "\\{"]) {
        const re = new RegExp(`[A-Za-z0-9_]+${shape}(?!\\s*")([^\\]\\)}]*)`, "g")
        let hit
        while ((hit = re.exec(line))) {
          if (/[():;,/]/.test(hit[1])) {
            issue(warnings, `Mermaid 节点文本含特殊字符却没加双引号，可能渲染失败：${line.trim()}`)
            break
          }
        }
      }
    }
  })
  return fences.length
}

function checkCommon(raw, body, errors) {
  if (!raw) {
    issue(errors, "缺少 YAML frontmatter（文件需以 --- 包裹的头部开始）")
    return {}
  }

  const title = field(raw, "title")
  const description = field(raw, "description")
  const tagList = tags(raw)

  if (!title) issue(errors, "frontmatter 缺少 title")
  if (!description) issue(errors, "frontmatter 缺少 description")
  if (!tagList.length) issue(errors, "frontmatter 缺少 tags")

  if (description) {
    if (description.length > MAX_DESCRIPTION) {
      issue(errors, `description 长度 ${description.length} 超过 ${MAX_DESCRIPTION} 字符`)
    }
    if (/[<>]/.test(description)) {
      issue(errors, "description 不能包含 < 或 >（会破坏宿主的元数据解析）")
    }
  }

  for (const tag of tagList) {
    if (!KEBAB.test(tag)) {
      issue(errors, `标签「${tag}」不合规：只能用小写英文与短横线，不许空格、中文或 / 层级`)
    }
  }
  if (tagList.length > MAX_TAGS) {
    issue(errors, `tags 最多 ${MAX_TAGS} 个，当前 ${tagList.length} 个；合并冗余标签`)
  }

  const fences = (body.match(/^```/gm) ?? []).length
  if (fences % 2 !== 0) issue(errors, "代码块围栏数量为奇数，存在未闭合的 ```")

  return { title, description, tagList }
}

function checkEmoji(body, mode, errors, extraText = "") {
  const prose = stripFences(body)
  const found = prose.match(new RegExp(EMOJI, "gu")) ?? []
  const forbidden = found.filter(
    (char) => mode !== "clippings" || !CLIPPING_EMOJI_ALLOWED.has(char),
  )
  if (forbidden.length) {
    issue(errors, `正文出现不允许的 emoji：${[...new Set(forbidden)].join(" ")}`)
  }
  const headerEmoji = extraText.match(new RegExp(EMOJI, "gu")) ?? []
  if (headerEmoji.length) {
    issue(
      errors,
      `frontmatter 的 title / description 不能包含 emoji：${[...new Set(headerEmoji)].join(" ")}`,
    )
  }
}

function checkNotes(body, errors, warnings, stats) {
  for (const heading of ["它解决什么问题", "它的核心机制是什么", "它在什么场景下不适用"]) {
    if (!hasHeading(body, heading)) issue(errors, `缺少必需章节：## ${heading}`)
  }
  if (!/^>\s*\[!note\]/m.test(body)) issue(errors, "缺少开头的一句话概念 Callout（> [!note]）")
  if (!/\[\[[^\]]+\]\]/.test(body)) issue(errors, "没有 [[Wiki-link]] 关联任何已有笔记")

  const chars = plainText(body).length
  stats.chars = chars
  if (chars < NOTE_CHARS.min) {
    issue(
      warnings,
      `正文仅 ${chars} 字，可能没讲清机制或边界（目标 ${NOTE_CHARS.idealMin}-${NOTE_CHARS.idealMax}）`,
    )
  } else if (chars > NOTE_CHARS.max) {
    issue(
      warnings,
      `正文 ${chars} 字，明显超出极简目标（${NOTE_CHARS.idealMin}-${NOTE_CHARS.idealMax}），考虑删减`,
    )
  }
}

function checkClippings(body, errors, warnings, stats, tagList) {
  if (!tagList.includes("clippings")) issue(errors, "模式 B 的 tags 必须包含 clippings")
  if (!hasHeading(body, "摘要")) issue(errors, "缺少「## 📝 摘要」章节")

  const glossary = body.match(/^##\s+.*术语表\s*$([\s\S]*?)(?=^##\s|^---\s*$|(?![\s\S]))/m)
  if (!glossary) {
    issue(errors, "缺少「## 📋 术语表」章节")
  } else {
    const rows = glossary[1]
      .split(/\r?\n/)
      .filter((line) => /^\s*\|/.test(line))
      .filter(
        (line) =>
          !line
            .replace(/^\s*\|/, "")
            .split("|")
            .every((cell) => /^\s*:?-+:?\s*$/.test(cell) || cell.trim() === ""),
      )
    const dataRows = Math.max(rows.length - 1, 0)
    stats.glossaryRows = dataRows
    if (dataRows < GLOSSARY_ROWS.min || dataRows > GLOSSARY_ROWS.max) {
      issue(errors, `术语表 ${dataRows} 行，需在 ${GLOSSARY_ROWS.min}-${GLOSSARY_ROWS.max} 行之间`)
    }
  }

  const prefixed = body.match(/^\s*(?:EN|En|en|译|中文)\s*[:：]/m)
  if (prefixed) issue(errors, "双语段落出现 EN:/译:/中文: 前缀，交替顺序本身就是标记")

  const bodyIndex = body.search(/^##\s+正文/m)
  const section = bodyIndex === -1 ? body : body.slice(bodyIndex)
  if (bodyIndex === -1) issue(warnings, "没有「## 正文」章节，按模板应为「## 正文（双语对照）」")

  const paras = paragraphs(section)
  let en = 0
  let zh = 0
  for (const para of paras) {
    if (/[\u4e00-\u9fff]/.test(para)) zh += 1
    else en += 1
  }
  stats.enParagraphs = en
  stats.zhParagraphs = zh

  if (en === 0 || zh === 0) {
    issue(errors, "正文没有形成中英双段对照（只检测到单语段落）")
  } else {
    if (zh / en < 0.5) issue(warnings, `中文段落（${zh}）明显少于英文段落（${en}），检查是否有漏译`)
    const last = paras.at(-1) ?? ""
    if (!/[\u4e00-\u9fff]/.test(last)) issue(warnings, "最后一个段落不是中文，检查译文是否被截断")
  }
}

function checkSkill(skillPath, errors, warnings, stats) {
  const text = readFileSync(skillPath, "utf8")
  const { raw, body } = parseFrontmatter(text)
  if (!raw) {
    issue(errors, "SKILL.md 缺少 frontmatter")
    return
  }
  const name = field(raw, "name")
  const description = field(raw, "description")
  if (!name) issue(errors, "缺少 name")
  if (!description) issue(errors, "缺少 description")
  if (name && !KEBAB.test(name)) issue(errors, `name「${name}」不是小写短横线格式`)
  if (description && description.length > MAX_DESCRIPTION) {
    issue(
      errors,
      `description 长度 ${description.length} 超过 ${MAX_DESCRIPTION} 字符（路由只读这一段）`,
    )
  }
  if (description && /[<>]/.test(description)) issue(errors, "description 不能包含 < 或 >")
  if (name && name !== basename(dirname(skillPath))) {
    issue(errors, `name「${name}」与目录名「${basename(dirname(skillPath))}」不一致`)
  }

  const lines = text.split(/\r?\n/).length
  stats.lines = lines
  stats.descriptionChars = description?.length ?? 0
  if (lines > 500) issue(warnings, `SKILL.md ${lines} 行，超过 500 行；考虑把细节移到 references/`)

  for (const [, , target] of text.matchAll(/\]\((\.\/)?(references\/[^)#]+\.md)\)/g)) {
    if (!existsSync(join(dirname(skillPath), target)))
      issue(errors, `引用的 reference 不存在：${target}`)
  }
  for (const [, target] of body.matchAll(/\]\(scripts\/([^)#]+)\)/g)) {
    if (!existsSync(join(dirname(skillPath), "scripts", target))) {
      issue(warnings, `引用的脚本不存在：scripts/${target}`)
    }
  }
}

function detectMode(filePath, body, tagList, forced) {
  if (forced && forced !== "auto") return forced
  if (tagList?.includes("clippings") || /content\/clippings\//.test(filePath)) return "clippings"
  if (/content\/notes\//.test(filePath)) return "notes"
  return /术语表|双语对照/.test(body) ? "clippings" : "notes"
}

function main() {
  const args = process.argv.slice(2)
  const errors = []
  const warnings = []
  const stats = {}

  if (args.includes("--skill")) {
    const index = args.indexOf("--skill")
    const defaultSkill = resolve(dirname(fileURLToPath(import.meta.url)), "..", "SKILL.md")
    const skillPath = resolve(args[index + 1] ?? defaultSkill)
    if (!existsSync(skillPath)) {
      console.log(
        JSON.stringify(
          { ok: false, errors: [`找不到文件：${skillPath}`], warnings, stats },
          null,
          2,
        ),
      )
      process.exit(1)
    }
    checkSkill(skillPath, errors, warnings, stats)
    console.log(
      JSON.stringify(
        {
          file: relative(process.cwd(), skillPath),
          mode: "skill",
          ok: errors.length === 0,
          errors,
          warnings,
          stats,
        },
        null,
        2,
      ),
    )
    process.exit(errors.length ? 1 : 0)
  }

  const modeArg = args.find((arg) => arg.startsWith("--mode="))?.split("=")[1] ?? "auto"
  const fileArg = args.find((arg) => !arg.startsWith("--"))
  if (!fileArg) {
    console.error(
      "用法：node check-archive.mjs <file.md> [--mode=notes|clippings|auto] | --skill [path]",
    )
    process.exit(2)
  }

  const filePath = resolve(fileArg)
  if (!existsSync(filePath)) {
    console.log(
      JSON.stringify(
        { file: fileArg, ok: false, errors: [`找不到文件：${fileArg}`], warnings, stats },
        null,
        2,
      ),
    )
    process.exit(1)
  }

  const text = readFileSync(filePath, "utf8")
  const { raw, body } = parseFrontmatter(text)
  const meta = checkCommon(raw, body, errors)
  const mode = detectMode(filePath, body, meta.tagList, modeArg)
  stats.lines = text.split(/\r?\n/).length

  if (mode === "clippings") {
    checkClippings(body, errors, warnings, stats, meta.tagList ?? [])
  } else {
    checkNotes(body, errors, warnings, stats)
  }
  checkEmoji(body, mode, errors, `${meta.title ?? ""} ${meta.description ?? ""}`)
  stats.mermaidBlocks = checkMermaid(body, errors, warnings)

  console.log(
    JSON.stringify(
      { file: fileArg, mode, ok: errors.length === 0, errors, warnings, stats },
      null,
      2,
    ),
  )
  process.exit(errors.length ? 1 : 0)
}

main()
