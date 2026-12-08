// 标签白名单（content/tags.json）与预算策略的唯一实现，
// 供 sync-tags 的生成、校验、报告共用，避免规则散落在 CLI 里。

import { TAG_RE } from "./frontmatter"

export interface TagPolicy {
  /** 注册表条目上限；只能调低，扩容必须人工确认 */
  ceiling: number
  /** 单篇笔记标签数上限 */
  perNote: number
  /** 存量超限债务：content 相对路径 → 迁移时记录的标签数，只允许变小 */
  overLimit: Record<string, number>
}

export interface TagIssue {
  /** 出问题的文件或标签，用于输出定位 */
  scope: string
  message: string
}

export interface NoteTags {
  file: string
  tags: string[]
}

export interface TagCheckInput {
  notes: NoteTags[]
  registry: string[]
  policy: TagPolicy
}

export interface TagCheckResult {
  errors: TagIssue[]
  warnings: TagIssue[]
}

/** 归一化：去连字符与词尾 s，把 ai-agent / ai-agents 这类变体归到同一个键 */
export function tagKey(tag: string): string {
  return tag.replace(/-/g, "").replace(/s$/, "")
}

/** 找出仅差连字符或复数的标签组 */
export function nearDuplicateGroups(tags: readonly string[]): string[][] {
  const groups = new Map<string, string[]>()
  for (const tag of tags) {
    const key = tagKey(tag)
    const group = groups.get(key)
    if (group) group.push(tag)
    else groups.set(key, [tag])
  }
  return [...groups.values()].filter((group) => group.length > 1)
}

/** 为拼错或变体的标签找一个已登记的替代项 */
export function suggestTag(tag: string, registry: readonly string[]): string | undefined {
  const key = tagKey(tag)
  const variant = registry.find((entry) => entry !== tag && tagKey(entry) === key)
  if (variant) return variant

  let best: string | undefined
  let bestScore = 0
  for (const entry of registry) {
    if (entry === tag) continue
    const score = commonPrefixLength(entry, tag)
    if (score >= 4 && score > bestScore) {
      best = entry
      bestScore = score
    }
  }
  return best
}

function commonPrefixLength(a: string, b: string): number {
  const max = Math.min(a.length, b.length)
  let index = 0
  while (index < max && a[index] === b[index]) index++
  return index
}

/** 单篇笔记的生效上限：存量债务可以把上限保留在迁移时的水平 */
export function tagLimit(file: string, policy: TagPolicy): number {
  return Math.max(policy.perNote, policy.overLimit[file] ?? 0)
}

export function checkTags({ notes, registry, policy }: TagCheckInput): TagCheckResult {
  const errors: TagIssue[] = []
  const warnings: TagIssue[] = []
  const registered = new Set(registry)
  const used = new Set<string>()

  for (const tag of registry) {
    if (!TAG_RE.test(tag)) {
      errors.push({
        scope: "content/tags.json",
        message: `"${tag}" 不是合法标签，只用小写字母、数字与连字符`,
      })
    }
  }
  for (const group of nearDuplicateGroups(registry)) {
    errors.push({
      scope: "content/tags.json",
      message: `近重复标签 ${group.join(" / ")}，保留一个并合并其余`,
    })
  }
  if (registry.length > policy.ceiling) {
    errors.push({
      scope: "content/tags.json",
      message: `注册表 ${registry.length} 项，超过上限 ${policy.ceiling}；先合并或退役旧标签，再新增`,
    })
  }

  const missing = new Map<string, string[]>()
  for (const note of notes) {
    for (const tag of note.tags) {
      used.add(tag)
      if (registered.has(tag)) continue
      const files = missing.get(tag) ?? []
      files.push(note.file)
      missing.set(tag, files)
    }

    const limit = tagLimit(note.file, policy)
    if (note.tags.length > limit) {
      errors.push({
        scope: note.file,
        message: `${note.tags.length} 个标签，上限 ${limit}；合并冗余标签或删掉最泛的一个`,
      })
    } else if (policy.overLimit[note.file] != null && note.tags.length <= policy.perNote) {
      warnings.push({
        scope: note.file,
        message: `标签已降到 ${note.tags.length} 个，可从 scripts/tag-policy.json 移除该债务条目`,
      })
    }
  }

  for (const [tag, files] of missing) {
    const suggestion = suggestTag(tag, registry)
    const sample = files.slice(0, 3).join(", ")
    const more = files.length > 3 ? ` 等 ${files.length} 篇` : ""
    errors.push({
      scope: tag,
      message: `未登记的标签 "${tag}"（${sample}${more}）${
        suggestion ? `；改用 "${suggestion}"` : "；先运行 npm run sync-tags 登记"
      }`,
    })
  }

  const unused = registry.filter((tag) => !used.has(tag))
  if (unused.length > 0) {
    const preview = unused.slice(0, 10).join(", ")
    warnings.push({
      scope: "content/tags.json",
      message: `${unused.length} 个标签已无笔记使用，可从注册表删除：${preview}${
        unused.length > 10 ? " …" : ""
      }`,
    })
  }

  const live = new Set(notes.map((note) => note.file))
  for (const file of Object.keys(policy.overLimit)) {
    if (!live.has(file)) {
      warnings.push({
        scope: file,
        message: "债务条目对应的文件已不存在，可从 scripts/tag-policy.json 删除",
      })
    }
  }

  return { errors, warnings }
}

export interface RegistryMergePlan {
  next: string[]
  added: string[]
  blocked: TagIssue[]
}

/** 把内容里出现的新标签并入注册表；近重复与超预算会被挡下 */
export function planRegistryMerge(
  registry: readonly string[],
  used: readonly string[],
  policy: TagPolicy,
): RegistryMergePlan {
  const registered = new Set(registry)
  const added: string[] = []
  const blocked: TagIssue[] = []

  for (const tag of used) {
    if (registered.has(tag) || added.includes(tag)) continue
    const variant = suggestTag(tag, [...registry, ...added])
    if (variant && tagKey(variant) === tagKey(tag)) {
      blocked.push({
        scope: tag,
        message: `与已登记标签 "${variant}" 仅差连字符或复数，请直接复用`,
      })
      continue
    }
    added.push(tag)
  }

  const next = [...registry, ...added].sort((a, b) => a.localeCompare(b, "en"))
  if (next.length > policy.ceiling) {
    blocked.push({
      scope: "content/tags.json",
      message: `登记后 ${next.length} 项，超过上限 ${policy.ceiling}；先合并或退役旧标签，或人工上调 ceiling`,
    })
  }

  return { next, added, blocked }
}
