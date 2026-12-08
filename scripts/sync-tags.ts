// 标签注册表工具：生成 / 校验 / 报告。
//
// content/tags.json 是标签白名单，不是自动快照：
//   npm run sync-tags     把内容里的新标签并入注册表，近重复与超预算会被拒绝
//   npm run check:tags    校验注册表、单篇上限与未登记标签
//   npm run tags:report   打印词频分布，辅助合并与退役
//
// 标签格式与 frontmatter 解析来自 scripts/lib/frontmatter.ts，
// 白名单与预算逻辑来自 scripts/lib/tag-registry.ts。

import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { join, relative } from "node:path"
import { collectContentFiles } from "./lib/content-files"
import { isIndexFile, parseFrontmatter, parseTags, tagProblemMessage } from "./lib/frontmatter"
import type { NoteTags, TagPolicy } from "./lib/tag-registry"
import { checkTags, planRegistryMerge } from "./lib/tag-registry"

const CONTENT_DIR = join(import.meta.dirname, "../content")
const REGISTRY_FILE = join(CONTENT_DIR, "tags.json")
const POLICY_FILE = join(import.meta.dirname, "tag-policy.json")

const mode = process.argv.includes("--check")
  ? "check"
  : process.argv.includes("--report")
    ? "report"
    : "write"

function fail(title: string, details: string[]): never {
  console.error(`sync-tags: ${title}`)
  for (const detail of details) console.error(`  ${detail}`)
  process.exit(1)
}

function loadPolicy(): TagPolicy {
  if (!existsSync(POLICY_FILE)) {
    fail(`${relative(process.cwd(), POLICY_FILE)} 不存在，无法读取标签预算`, [])
  }
  const raw = JSON.parse(readFileSync(POLICY_FILE, "utf-8")) as Partial<TagPolicy>
  if (typeof raw.ceiling !== "number" || typeof raw.perNote !== "number") {
    fail("scripts/tag-policy.json 缺少 ceiling 或 perNote", [])
  }
  return { ceiling: raw.ceiling, perNote: raw.perNote, overLimit: raw.overLimit ?? {} }
}

function loadRegistry(): string[] {
  if (!existsSync(REGISTRY_FILE)) return []
  return JSON.parse(readFileSync(REGISTRY_FILE, "utf-8")) as string[]
}

function collectNotes() {
  const problems: string[] = []
  const notes: NoteTags[] = []

  for (const file of collectContentFiles(CONTENT_DIR)) {
    const { data } = parseFrontmatter(readFileSync(file, "utf-8"))
    if (!data) continue

    const parsed = parseTags(data.tags)
    const rel = relative(CONTENT_DIR, file)
    // index.md 与内容检查保持一致：不参与标签格式校验
    if (!isIndexFile(file)) {
      for (const problem of parsed.problems) problems.push(`${rel}: ${tagProblemMessage(problem)}`)
    }
    if (parsed.tags.length > 0) notes.push({ file: rel, tags: parsed.tags })
  }

  if (problems.length > 0) fail("invalid tag declarations found", problems)
  return notes
}

function report(notes: NoteTags[], registry: string[], policy: TagPolicy) {
  const counts = new Map<string, number>()
  let instances = 0
  const overflow = notes
    .filter((note) => note.tags.length > policy.perNote)
    .sort((a, b) => b.tags.length - a.tags.length)

  for (const note of notes) {
    instances += note.tags.length
    for (const tag of note.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }

  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  const buckets = [
    ["1", (n: number) => n === 1],
    ["2", (n: number) => n === 2],
    ["3-5", (n: number) => n >= 3 && n <= 5],
    ["6-10", (n: number) => n >= 6 && n <= 10],
    ["11-30", (n: number) => n >= 11 && n <= 30],
    ["31+", (n: number) => n > 30],
  ] as const

  console.log(
    `注册表 ${registry.length} 项 / 上限 ${policy.ceiling}（剩余 ${policy.ceiling - registry.length}）`,
  )
  console.log(
    `笔记 ${notes.length} 篇，标签实例 ${instances}，篇均 ${(instances / notes.length).toFixed(2)}，单篇上限 ${policy.perNote}`,
  )
  console.log(
    "分布：" +
      buckets
        .map(([label, match]) => `${label} 次 ${ranked.filter(([, n]) => match(n)).length}`)
        .join(" · "),
  )

  console.log("\n使用最多：")
  for (const [tag, n] of ranked.slice(0, 20)) console.log(`  ${String(n).padStart(3)}  ${tag}`)

  const singles = ranked.filter(([, n]) => n === 1).map(([tag]) => tag)
  if (singles.length > 0) {
    console.log(`\n仅用 1 次的 ${singles.length} 个标签（优先合并或退役）：`)
    console.log("  " + singles.join(", "))
  }

  const unused = registry.filter((tag) => !counts.has(tag))
  if (unused.length > 0)
    console.log(`\n已无笔记使用的注册标签 ${unused.length} 个：${unused.join(", ")}`)

  if (overflow.length > 0) {
    console.log(`\n超过 ${policy.perNote} 个标签的 ${overflow.length} 篇（存量债务）：`)
    for (const note of overflow.slice(0, 10)) console.log(`  [${note.tags.length}] ${note.file}`)
    if (overflow.length > 10) console.log(`  … 其余 ${overflow.length - 10} 篇`)
  }
}

const policy = loadPolicy()
const registry = loadRegistry()
const notes = collectNotes()

if (mode === "report") {
  report(notes, registry, policy)
  process.exit(0)
}

const { errors, warnings } = checkTags({ notes, registry, policy })
for (const issue of warnings) console.warn(`sync-tags: [warn] ${issue.scope} — ${issue.message}`)

if (mode === "check") {
  if (errors.length > 0) {
    fail(
      `${errors.length} 个标签问题`,
      errors.map((issue) => `${issue.scope} — ${issue.message}`),
    )
  }
  console.log(
    `sync-tags: ${registry.length} tags / ceiling ${policy.ceiling}, ${notes.length} notes, registry in sync`,
  )
  process.exit(0)
}

const used = new Set<string>()
for (const note of notes) for (const tag of note.tags) used.add(tag)

const plan = planRegistryMerge(registry, [...used], policy)
if (plan.blocked.length > 0) {
  fail(
    "无法登记新标签",
    plan.blocked.map((issue) => `${issue.scope} — ${issue.message}`),
  )
}

const output = JSON.stringify(plan.next, null, 2) + "\n"
if (!existsSync(REGISTRY_FILE) || readFileSync(REGISTRY_FILE, "utf-8") !== output) {
  writeFileSync(REGISTRY_FILE, output)
}
if (plan.added.length > 0) {
  console.log(`sync-tags: 新增 ${plan.added.length} 个标签 — ${plan.added.join(", ")}`)
}
console.log(
  `sync-tags: ${plan.next.length} tags → content/tags.json（上限 ${policy.ceiling}，剩余 ${
    policy.ceiling - plan.next.length
  }）`,
)
