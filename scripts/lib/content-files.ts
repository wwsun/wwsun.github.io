// 「哪些文件算文章内容」的唯一实现，内容检查与 sync-tags 共用同一份文档集合。

import { existsSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"

export const ARTICLE_DIRS = ["blog", "notes", "clippings", "learning"]
export const ROOT_PAGES = ["index.md", "about.md"]

/** 递归收集目录下的 Markdown 文件（绝对路径，不排序） */
export function walkMarkdown(dir: string): string[] {
  if (!existsSync(dir)) return []
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) out.push(...walkMarkdown(full))
    else if (entry.endsWith(".md")) out.push(full)
  }
  return out
}

/** 站点参与检查与标签统计的全部 Markdown 文件 */
export function collectContentFiles(contentDir: string): string[] {
  const articles = ARTICLE_DIRS.flatMap((dir) => walkMarkdown(join(contentDir, dir)))
  const rootPages = ROOT_PAGES.map((name) => join(contentDir, name)).filter((file) =>
    existsSync(file),
  )
  return [...articles, ...rootPages].sort()
}
