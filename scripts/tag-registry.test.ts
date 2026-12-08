import assert from "node:assert/strict"
import { test } from "node:test"
import type { TagPolicy } from "./lib/tag-registry"
import {
  checkTags,
  nearDuplicateGroups,
  planRegistryMerge,
  suggestTag,
  tagKey,
  tagLimit,
} from "./lib/tag-registry"

const policy = (patch: Partial<TagPolicy> = {}): TagPolicy => ({
  ceiling: 100,
  perNote: 4,
  overLimit: {},
  ...patch,
})

test("tagKey 把复数与连字符变体归到同一个键", () => {
  assert.equal(tagKey("ai-agents"), tagKey("ai-agent"))
  assert.equal(tagKey("dev-tools"), tagKey("devtools"))
  assert.notEqual(tagKey("skills"), tagKey("skill-design"))
})

test("nearDuplicateGroups 只返回存在变体的分组", () => {
  assert.deepEqual(nearDuplicateGroups(["agent", "ai-agent", "ai-agents"]), [
    ["ai-agent", "ai-agents"],
  ])
  assert.deepEqual(nearDuplicateGroups(["agent", "claude-code"]), [])
})

test("suggestTag 优先给同键变体，其次给前缀相近项", () => {
  assert.equal(suggestTag("ai-agents", ["ai-agent", "agent"]), "ai-agent")
  assert.equal(suggestTag("skill-md", ["skills"]), "skills")
  assert.equal(suggestTag("podman", ["kubernetes"]), undefined)
})

test("未登记的标签报错并给出替代项", () => {
  const { errors } = checkTags({
    notes: [{ file: "notes/a.md", tags: ["ai-agents"] }],
    registry: ["ai-agent"],
    policy: policy(),
  })

  assert.equal(errors.length, 1)
  assert.match(errors[0].message, /未登记的标签 "ai-agents"/)
  assert.match(errors[0].message, /改用 "ai-agent"/)
})

test("单篇超过 perNote 报错，存量债务按记录值放行", () => {
  const tags = ["a", "b", "c", "d", "e"]
  const fresh = checkTags({
    notes: [{ file: "notes/new.md", tags }],
    registry: [...tags],
    policy: policy(),
  })
  assert.equal(fresh.errors.length, 1)
  assert.match(fresh.errors[0].message, /5 个标签，上限 4/)

  const legacy = checkTags({
    notes: [{ file: "clippings/old.md", tags }],
    registry: [...tags],
    policy: policy({ overLimit: { "clippings/old.md": 5 } }),
  })
  assert.equal(legacy.errors.length, 0)

  const grown = checkTags({
    notes: [{ file: "clippings/old.md", tags: [...tags, "f"] }],
    registry: [...tags, "f"],
    policy: policy({ overLimit: { "clippings/old.md": 5 } }),
  })
  assert.match(grown.errors[0].message, /6 个标签，上限 5/)
})

test("债务条目已缓解时提醒移除", () => {
  const { warnings } = checkTags({
    notes: [{ file: "clippings/old.md", tags: ["a", "b"] }],
    registry: ["a", "b"],
    policy: policy({ overLimit: { "clippings/old.md": 5 } }),
  })

  assert.equal(warnings.length, 1)
  assert.match(warnings[0].message, /移除该债务条目/)
})

test("注册表超上限、含近重复、含失效条目分别报错或告警", () => {
  const overCeiling = checkTags({
    notes: [{ file: "a.md", tags: ["a"] }],
    registry: ["a", "b", "c"],
    policy: policy({ ceiling: 2 }),
  })
  assert.ok(overCeiling.errors.some((issue) => issue.message.includes("超过上限 2")))

  const duplicated = checkTags({
    notes: [{ file: "a.md", tags: ["ai-agent"] }],
    registry: ["ai-agent", "ai-agents"],
    policy: policy(),
  })
  assert.ok(duplicated.errors.some((issue) => issue.message.includes("近重复标签")))

  const unused = checkTags({
    notes: [{ file: "a.md", tags: ["a"] }],
    registry: ["a", "zombie"],
    policy: policy(),
  })
  assert.equal(unused.errors.length, 0)
  assert.ok(unused.warnings.some((issue) => issue.message.includes("已无笔记使用")))
})

test("tagLimit 取 perNote 与债务记录的较大值", () => {
  assert.equal(tagLimit("notes/a.md", policy()), 4)
  assert.equal(tagLimit("clippings/old.md", policy({ overLimit: { "clippings/old.md": 7 } })), 7)
})

test("planRegistryMerge 登记新标签但拦下近重复与超预算", () => {
  const merged = planRegistryMerge(["agent"], ["agent", "podman"], policy())
  assert.deepEqual(merged.added, ["podman"])
  assert.deepEqual(merged.next, ["agent", "podman"])
  assert.equal(merged.blocked.length, 0)

  const rejected = planRegistryMerge(["ai-agent"], ["ai-agents"], policy())
  assert.ok(rejected.added.length === 0)
  assert.match(rejected.blocked[0].message, /仅差连字符或复数/)

  const full = planRegistryMerge(["a", "b"], ["c"], policy({ ceiling: 2 }))
  assert.ok(full.blocked.some((issue) => issue.message.includes("超过上限 2")))
})
