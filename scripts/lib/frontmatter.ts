// frontmatter 与标签规则的唯一实现，供内容检查与 sync-tags 共用，
// 避免两处规则漂移。

import { basename } from "node:path"
import YAML from "yaml"

export const TAG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const FM_RE = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/

export interface ParsedNote {
  data: Record<string, unknown> | null
  body: string
  parseError?: string
}

export function parseFrontmatter(text: string): ParsedNote {
  const match = text.match(FM_RE)
  if (!match) return { data: null, body: text }
  try {
    return { data: YAML.parse(match[1]) ?? {}, body: text.slice(match[0].length) }
  } catch (error) {
    return {
      data: null,
      parseError: error instanceof Error ? error.message : String(error),
      body: text.slice(match[0].length),
    }
  }
}

export type TagProblem =
  { kind: "not-list"; value: unknown } | { kind: "empty" } | { kind: "invalid"; value: unknown }

export interface ParsedTags {
  tags: string[]
  problems: TagProblem[]
}

/** 解析 tags 字段：只接受小写短横线格式的 YAML 列表，问题交给调用方决定如何处理 */
export function parseTags(raw: unknown): ParsedTags {
  if (raw == null) return { tags: [], problems: [] }

  if (!Array.isArray(raw)) {
    return { tags: [], problems: [{ kind: "not-list", value: raw }] }
  }
  if (raw.length === 0) {
    return { tags: [], problems: [{ kind: "empty" }] }
  }

  const tags: string[] = []
  const problems: TagProblem[] = []
  for (const entry of raw) {
    const tag = typeof entry === "string" ? entry.trim() : entry
    if (typeof tag !== "string" || !TAG_RE.test(tag)) {
      problems.push({ kind: "invalid", value: entry })
      continue
    }
    tags.push(tag)
  }
  return { tags, problems }
}

export function tagProblemMessage(problem: TagProblem): string {
  switch (problem.kind) {
    case "not-list":
      return "tags must be a YAML list, not a comma-separated string"
    case "empty":
      return "Frontmatter tags must not be empty"
    case "invalid":
      return `Invalid tag "${String(problem.value)}"; use lowercase letters, digits and hyphens`
  }
}

export function isIndexFile(file: string): boolean {
  return basename(file).toLowerCase() === "index.md"
}
