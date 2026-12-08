// 站点内容完整性检查的纯逻辑层，供 CLI（scripts/check-content.ts）
// 与单测（scripts/content-check.test.ts）共用，不读取 process.argv。

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path"
import { collectContentFiles } from "./content-files"
import { isIndexFile, parseFrontmatter, parseTags, tagProblemMessage } from "./frontmatter"

// 按媒体文件处理的嵌入扩展名；其余 ![[...]] 一律视为笔记嵌入
const MEDIA_EXT = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".svg",
  ".avif",
  ".mov",
  ".mp4",
  ".pdf",
])
const TITLE_EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u
// 接受 YYYY-MM-DD 以及带时分的写法，拒绝空值与随意格式
const FM_DATE_RE = /^\d{4}-\d{2}-\d{2}(?:[ T].*)?$/
const EMPTY_BASELINE: Required<ContentBaseline> = {
  missingMedia: [],
  brokenLinks: [],
  unresolvedWikilinks: [],
}

const BUCKETS = ["missingMedia", "brokenLinks", "unresolvedWikilinks"] as const
type BucketName = (typeof BUCKETS)[number]

export interface ContentIssue {
  file: string
  line: number
  message: string
}

export interface ContentBaseline {
  missingMedia?: string[]
  brokenLinks?: string[]
  unresolvedWikilinks?: string[]
}

export interface ContentCheckResult {
  files: number
  errors: ContentIssue[]
  warnings: ContentIssue[]
}

export interface ContentCheckOptions {
  root?: string
  /** 省略时读取 scripts/content-baseline.json */
  baseline?: ContentBaseline
}

function normalize(value: string): string {
  return value.split(sep).join("/")
}

// 用等长空白替换被剔除的片段，保持下标不变，行号才与原文对齐
function mask(segment: string): string {
  return segment.replace(/[^\n]/g, " ")
}

export function stripCode(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, mask)
    .replace(/~~~[\s\S]*?~~~/g, mask)
    .replace(/`[^`\n]*`/g, mask)
    .replace(/<!--[\s\S]*?-->/g, mask)
}

function lineOf(text: string, index: number): number {
  return text.slice(0, index).split(/\r?\n/).length
}

function loadBaseline(file: string): Required<ContentBaseline> {
  if (!existsSync(file)) return { ...EMPTY_BASELINE }
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8")) as ContentBaseline
    return {
      missingMedia: parsed.missingMedia ?? [],
      brokenLinks: parsed.brokenLinks ?? [],
      unresolvedWikilinks: parsed.unresolvedWikilinks ?? [],
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error(`Failed to read ${file}: ${message}`)
    return { ...EMPTY_BASELINE }
  }
}

function isMediaPath(target: string): boolean {
  return MEDIA_EXT.has(extname(target).toLowerCase())
}

function resolveLocalPath(
  file: string,
  rawPath: string,
  { root, contentDir }: { root: string; contentDir: string },
): string | null {
  let value = rawPath.trim().replace(/^<|>$/g, "")
  try {
    value = decodeURIComponent(value)
  } catch {
    // 保留原值，路径非法时会在后续检查里被报出来
  }
  const clean = value.split("#")[0].split("?")[0]
  if (!clean) return null
  if (clean.startsWith("/static/")) {
    return join(root, "quartz", "static", clean.slice("/static/".length))
  }
  if (clean.startsWith("/assets/"))
    return join(contentDir, "assets", clean.slice("/assets/".length))
  if (clean.startsWith("/")) return null
  return resolve(dirname(file), clean)
}

function isSiteRoute(pathname: string, slugSet: Set<string>): boolean {
  if (pathname === "/" || pathname === "/index.xml" || pathname === "/sitemap.xml") return true
  if (pathname.startsWith("/tags/") || pathname === "/tags") return true
  if (pathname.startsWith("/static/")) return true
  const normalized = pathname.replace(/^\/|\/$/g, "")
  return slugSet.has(normalized.toLowerCase())
}

/** 扫描 content 目录，返回错误与警告清单 */
export function runContentCheck({ root, baseline }: ContentCheckOptions = {}): ContentCheckResult {
  const rootDir = resolve(root ?? join(import.meta.dirname, "..", ".."))
  const contentDir = join(rootDir, "content")
  const assetsDir = join(contentDir, "assets")
  const known = baseline
    ? {
        missingMedia: baseline.missingMedia ?? [],
        brokenLinks: baseline.brokenLinks ?? [],
        unresolvedWikilinks: baseline.unresolvedWikilinks ?? [],
      }
    : loadBaseline(join(rootDir, "scripts", "content-baseline.json"))

  const allMarkdown = collectContentFiles(contentDir)

  const slugSet = new Set<string>()
  const stemSet = new Set<string>()
  for (const file of allMarkdown) {
    slugSet.add(normalize(relative(contentDir, file)).replace(/\.md$/i, "").toLowerCase())
    stemSet.add(basename(file, ".md").toLowerCase())
  }

  const assetNames = new Set<string>()
  for (const entry of existsSync(assetsDir) ? readdirSync(assetsDir) : []) {
    if (statSync(join(assetsDir, entry)).isFile()) assetNames.add(entry.toLowerCase())
  }

  const errors: ContentIssue[] = []
  const warnings: ContentIssue[] = []
  const allowed: Record<BucketName, Set<string>> = {
    missingMedia: new Set(known.missingMedia),
    brokenLinks: new Set(known.brokenLinks),
    unresolvedWikilinks: new Set(known.unresolvedWikilinks),
  }
  const used: Record<BucketName, Set<string>> = {
    missingMedia: new Set(),
    brokenLinks: new Set(),
    unresolvedWikilinks: new Set(),
  }

  // 笔记解析：完整 slug、同名 stem 与资产文件名均可命中
  const resolveNote = (target: string): boolean => {
    const key = target.toLowerCase().replace(/\.md$/i, "")
    return slugSet.has(key) || stemSet.has(key) || assetNames.has(basename(key))
  }

  for (const file of allMarkdown) {
    const text = readFileSync(file, "utf8")
    const { data, body, parseError } = parseFrontmatter(text)
    const bodyOffset = text.length - body.length
    const scan = stripCode(body)
    const rel = normalize(relative(contentDir, file))
    const isIndex = isIndexFile(file)
    // 下标基于剔除代码后的 body，转回原文再算行号，避免 frontmatter 与代码块造成偏移
    const lineAt = (index: number): number => lineOf(text, bodyOffset + index)

    // baseline 只按 `文件::目标` 精确匹配，避免一条记录放过所有同名文件
    const report = (
      bucket: BucketName,
      target: string,
      line: number,
      message: string,
      knownMessage: string,
    ): void => {
      const key = `${rel}::${target}`
      if (allowed[bucket].has(key)) {
        used[bucket].add(key)
        warnings.push({ file: rel, line, message: knownMessage })
      } else {
        errors.push({ file: rel, line, message })
      }
    }

    if (!data && parseError) {
      errors.push({ file: rel, line: 1, message: `Invalid YAML frontmatter: ${parseError}` })
    } else if (!data) {
      errors.push({ file: rel, line: 1, message: "Missing YAML frontmatter" })
    } else {
      if (!data.title) errors.push({ file: rel, line: 1, message: "Frontmatter is missing title" })
      if ((!data.description || String(data.description).trim() === "未命名") && !isIndex) {
        errors.push({ file: rel, line: 1, message: "Frontmatter is missing description" })
      }
      if (typeof data.title === "string" && TITLE_EMOJI_RE.test(data.title)) {
        errors.push({ file: rel, line: 1, message: "Frontmatter title contains emoji" })
      }

      // 文章列表按 date 排序；缺失会让所有列表退回文件修改时间
      if (!isIndex && !FM_DATE_RE.test(String(data.date ?? ""))) {
        errors.push({
          file: rel,
          line: 1,
          message: "Frontmatter is missing a valid date (YYYY-MM-DD); article lists sort by it",
        })
      }

      if (!isIndex) {
        if (data.tags == null) {
          errors.push({ file: rel, line: 1, message: "Frontmatter is missing tags" })
        } else {
          for (const problem of parseTags(data.tags).problems) {
            errors.push({ file: rel, line: 1, message: tagProblemMessage(problem) })
          }
        }
      }

      if (rel.startsWith("clippings/") && !isIndex && !data.source) {
        warnings.push({ file: rel, line: 1, message: "Clipping is missing source" })
      }
    }

    // ![[...]]：媒体文件检查存在性，笔记嵌入检查可解析性
    for (const match of scan.matchAll(/!\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]/g)) {
      const target = match[1].trim()
      const line = lineAt(match.index)

      if (!isMediaPath(target)) {
        if (!resolveNote(target)) {
          report(
            "unresolvedWikilinks",
            target,
            line,
            `Unresolved embed: ![[${target}]]`,
            `Known unresolved embed: ![[${target}]]`,
          )
        }
        continue
      }

      const name = basename(target).toLowerCase()
      if (!assetNames.has(name) && !existsSync(join(assetsDir, target))) {
        report(
          "missingMedia",
          target,
          line,
          `Missing media: ${target}`,
          `Known missing media: ${target}`,
        )
      }
    }

    // 本地引用（Markdown 链接与图片）共用同一套解析规则
    const checkReference = (rawTarget: string, line: number, kind: "link" | "image"): void => {
      const label = kind === "image" ? "image" : "link"
      const target = rawTarget.replace(/^<|>$/g, "")
      if (!target || target.startsWith("#")) return
      if (/^(https?:|mailto:|tel:|data:)/i.test(target)) return

      const local = resolveLocalPath(file, target, { root: rootDir, contentDir })
      if (local) {
        if (!existsSync(local)) {
          report(
            kind === "image" ? "missingMedia" : "brokenLinks",
            target,
            line,
            `Missing ${label}: ${target}`,
            `Known missing ${label}: ${target}`,
          )
        }
        return
      }

      const pathname = target.split("#")[0].split("?")[0]
      if (!pathname.startsWith("/")) return
      if (!isSiteRoute(pathname, slugSet)) {
        report(
          "brokenLinks",
          target,
          line,
          `Broken site ${label}: ${target}`,
          `Known broken site ${label}: ${target}`,
        )
      }
    }

    for (const match of scan.matchAll(
      /(?<!!)\[([^\]]*)\]\(\s*(<[^>]+>|[^)\s]+)(?:\s+"[^"]*")?\)/g,
    )) {
      checkReference(match[2].trim(), lineAt(match.index), "link")
    }

    for (const match of scan.matchAll(/!\[([^\]]*)\]\(\s*(<[^>]+>|[^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      checkReference(match[2].trim(), lineAt(match.index), "image")
    }

    for (const match of scan.matchAll(/(?<!!)\[\[([^\]]+)\]\]/g)) {
      const target = match[1].split("|")[0].split("#")[0].trim()
      if (!target) continue
      // 形如 `[[ -f "$file" ]]` 的 shell 测试表达式不是 wikilink
      if (/\$|==|^\s*[!-]/.test(target)) continue
      // 形如 `[[1]](https://...)` 的脚注式 Markdown 链接
      if (scan.slice(match.index + match[0].length).startsWith("(")) continue
      if (resolveNote(target)) continue
      report(
        "unresolvedWikilinks",
        target,
        lineAt(match.index),
        `Unresolved wikilink: [[${target}]]`,
        `Known unresolved wikilink: [[${target}]]`,
      )
    }
  }

  // baseline 只增不减会逐渐失真，命中不到的一律提示移除
  for (const bucket of BUCKETS) {
    for (const entry of new Set(known[bucket])) {
      if (used[bucket].has(entry)) continue
      const owner = entry.includes("::") ? entry.slice(0, entry.indexOf("::")) : entry
      warnings.push({
        file: owner,
        line: 1,
        message: `Stale baseline entry, remove it from scripts/content-baseline.json: ${entry}`,
      })
    }
  }

  return { files: allMarkdown.length, errors, warnings }
}
