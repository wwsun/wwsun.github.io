// 汇总 content 下的标签写入 content/tags.json。
// 标签规则与 frontmatter 解析来自 scripts/lib/frontmatter.ts，与内容检查共用一份实现。

import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { join, relative } from "node:path"
import { collectContentFiles } from "./lib/content-files"
import { isIndexFile, parseFrontmatter, parseTags, tagProblemMessage } from "./lib/frontmatter"

const CONTENT_DIR = join(import.meta.dirname, "../content")
const OUTPUT_FILE = join(CONTENT_DIR, "tags.json")
const checkOnly = process.argv.includes("--check")

const tagSet = new Set<string>()
const problems: Array<{ file: string; message: string }> = []

for (const file of collectContentFiles(CONTENT_DIR)) {
  const { data } = parseFrontmatter(readFileSync(file, "utf-8"))
  if (!data) continue

  const parsed = parseTags(data.tags)
  // index.md 与内容检查保持一致：不参与标签格式校验
  if (!isIndexFile(file)) {
    for (const problem of parsed.problems) {
      problems.push({ file: relative(CONTENT_DIR, file), message: tagProblemMessage(problem) })
    }
  }
  for (const tag of parsed.tags) tagSet.add(tag)
}

if (problems.length > 0) {
  console.error("sync-tags: invalid tag declarations found:")
  for (const { file, message } of problems) {
    console.error(`  ${file}: ${message}`)
  }
  process.exit(1)
}

const tags = [...tagSet].sort((a, b) => a.localeCompare(b, "en"))
const output = JSON.stringify(tags, null, 2) + "\n"

if (checkOnly) {
  if (!existsSync(OUTPUT_FILE)) {
    console.error("sync-tags: content/tags.json is missing; run `npm run sync-tags`")
    process.exit(1)
  }
  if (readFileSync(OUTPUT_FILE, "utf-8") !== output) {
    console.error("sync-tags: content/tags.json is out of date; run `npm run sync-tags`")
    process.exit(1)
  }
  console.log(`sync-tags: ${tags.length} tags, content/tags.json is up to date`)
} else {
  writeFileSync(OUTPUT_FILE, output)
  console.log(`sync-tags: ${tags.length} tags → content/tags.json`)
}
