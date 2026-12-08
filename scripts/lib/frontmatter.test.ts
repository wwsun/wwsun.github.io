import assert from "node:assert/strict"
import { test } from "node:test"
import { parseFrontmatter, parseTags } from "./frontmatter"

test("parseTags accepts a YAML list of kebab-case tags", () => {
  assert.deepEqual(parseTags(["ai-agent", "css"]), { tags: ["ai-agent", "css"], problems: [] })
})

test("parseTags treats a missing field as empty without noise", () => {
  assert.deepEqual(parseTags(undefined), { tags: [], problems: [] })
})

test("parseTags rejects comma-separated strings instead of splitting them", () => {
  const result = parseTags("ai-agent, css")

  assert.deepEqual(result.tags, [])
  assert.deepEqual(result.problems, [{ kind: "not-list", value: "ai-agent, css" }])
})

test("parseTags reports empty, non-string and malformed entries", () => {
  assert.deepEqual(parseTags([]).problems, [{ kind: "empty" }])

  const mixed = parseTags(["ok-tag", "Bad Tag", 42])
  assert.deepEqual(mixed.tags, ["ok-tag"])
  assert.deepEqual(mixed.problems, [
    { kind: "invalid", value: "Bad Tag" },
    { kind: "invalid", value: 42 },
  ])
})

test("parseFrontmatter separates body and reports YAML errors", () => {
  const ok = parseFrontmatter("---\ntitle: x\n---\n\n正文\n")
  assert.equal(ok.data?.title, "x")
  assert.equal(ok.body, "\n正文\n")
  assert.equal(ok.parseError, undefined)

  const broken = parseFrontmatter("---\ntitle: [unclosed\n---\n正文\n")
  assert.equal(broken.data, null)
  assert.ok(broken.parseError)
  assert.equal(broken.body, "正文\n")
})
