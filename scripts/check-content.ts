// Quartz 站点内容完整性检查 CLI。
//
// 用法：
//   npx tsx scripts/check-content.ts
//   npx tsx scripts/check-content.ts --json
//
// 检查项：frontmatter、标签格式、本地媒体、本地 Markdown 链接与图片、wikilink / 嵌入。
// 历史遗留问题记录在 scripts/content-baseline.json，新增回归仍会失败。

import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { runContentCheck } from "./lib/content-check"

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const jsonOutput = process.argv.slice(2).includes("--json")

const { files, errors, warnings } = runContentCheck({ root: ROOT })

if (jsonOutput) {
  console.log(
    JSON.stringify(
      {
        files,
        errors: errors.length,
        warnings: warnings.length,
        errorDetails: errors,
        warningDetails: warnings,
      },
      null,
      2,
    ),
  )
} else {
  console.log(`Content check: ${files} files, ${errors.length} errors, ${warnings.length} warnings`)
  for (const item of errors.slice(0, 60)) {
    console.log(`  [error] ${item.file}:${item.line} ${item.message}`)
  }
  if (errors.length > 60) console.log(`  ... and ${errors.length - 60} more errors`)
  for (const item of warnings.slice(0, 20)) {
    console.log(`  [warn]  ${item.file}:${item.line} ${item.message}`)
  }
  if (warnings.length > 20) console.log(`  ... and ${warnings.length - 20} more warnings`)
}

process.exit(errors.length > 0 ? 1 : 0)
