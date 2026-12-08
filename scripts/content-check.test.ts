import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { test } from "node:test"
import type { ContentBaseline, ContentIssue } from "./lib/content-check"
import { runContentCheck } from "./lib/content-check"

// 合法 frontmatter，用于把断言聚焦在被测的引用检查上
const FM = '---\ntitle: "t"\ndescription: d\ndate: 2026-01-01\ntags:\n  - ok\n---\n'

function fixture(t: { after: (fn: () => void) => void }, files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "content-check-"))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  for (const [path, content] of Object.entries(files)) {
    const full = join(root, path)
    mkdirSync(dirname(full), { recursive: true })
    writeFileSync(full, content)
  }
  return root
}

function messages(items: ContentIssue[]): string[] {
  return items.map((item) => item.message)
}

test("reports line numbers aligned with the source file", (t) => {
  const root = fixture(t, {
    "content/notes/a.md": `${FM}\n\`\`\`bash\n[[ -f x ]] && echo hi\n\`\`\`\n\n[[缺失]]\n`,
  })

  const { errors } = runContentCheck({ root, baseline: {} })

  assert.equal(errors.length, 1, `unexpected errors: ${messages(errors)}`)
  assert.match(errors[0].message, /Unresolved wikilink/)
  // frontmatter 7 行 + 代码围栏，真实行号是 13
  assert.equal(errors[0].line, 13)
})

test("reports missing markdown images", (t) => {
  const root = fixture(t, {
    "content/notes/a.md": `${FM}\n![](missing.png)\n\n![alt](/assets/nope.png)\n`,
  })

  const { errors } = runContentCheck({ root, baseline: {} })

  assert.deepEqual(messages(errors), [
    "Missing image: missing.png",
    "Missing image: /assets/nope.png",
  ])
})

test("accepts existing local and remote images", (t) => {
  const root = fixture(t, {
    "content/assets/pic.png": "",
    "content/notes/a.md": `${FM}\n![](../assets/pic.png)\n\n![a](/assets/pic.png)\n\n![r](https://example.com/x.png)\n`,
  })

  const { errors } = runContentCheck({ root, baseline: {} })

  assert.deepEqual(messages(errors), [])
})

test("treats ![[note]] as an embed instead of missing media", (t) => {
  const root = fixture(t, {
    "content/notes/target.md": `${FM}\n正文\n`,
    "content/notes/a.md": `${FM}\n![[target]]\n\n![[ghost]]\n`,
  })

  const { errors } = runContentCheck({ root, baseline: {} })

  assert.deepEqual(messages(errors), ["Unresolved embed: ![[ghost]]"])
})

test("still validates media embeds", (t) => {
  const root = fixture(t, {
    "content/assets/pic.png": "",
    "content/notes/a.md": `${FM}\n![[gone.png]]\n\n![[pic.png|300]]\n`,
  })

  const { errors } = runContentCheck({ root, baseline: {} })

  assert.deepEqual(messages(errors), ["Missing media: gone.png"])
})

test("downgrades known issues from the baseline to warnings", (t) => {
  const root = fixture(t, {
    "content/notes/a.md": `${FM}\n![x](gone.png)\n`,
  })

  const { errors, warnings } = runContentCheck({
    root,
    baseline: { missingMedia: ["notes/a.md::gone.png"] },
  })

  assert.deepEqual(messages(errors), [])
  assert.deepEqual(messages(warnings), ["Known missing image: gone.png"])
})

test("requires file-scoped baseline keys", (t) => {
  const root = fixture(t, {
    "content/notes/a.md": `${FM}\n![x](gone.png)\n`,
  })

  // 裸文件名不再能放过任意文件里的同名目标
  const { errors } = runContentCheck({ root, baseline: { missingMedia: ["gone.png"] } })

  assert.deepEqual(messages(errors), ["Missing image: gone.png"])
})

test("warns about baseline entries that no longer match", (t) => {
  const root = fixture(t, {
    "content/notes/a.md": `${FM}\n正文\n`,
  })
  const baseline: ContentBaseline = { missingMedia: ["notes/a.md::recovered.png"] }

  const { errors, warnings } = runContentCheck({ root, baseline })

  assert.deepEqual(messages(errors), [])
  assert.deepEqual(messages(warnings), [
    "Stale baseline entry, remove it from scripts/content-baseline.json: notes/a.md::recovered.png",
  ])
})

test("reports tag problems with the shared rule set", (t) => {
  const root = fixture(t, {
    "content/notes/a.md": "---\ntitle: t\ndescription: d\ndate: 2026-01-01\ntags: foo, bar\n---\n",
    "content/notes/b.md":
      "---\ntitle: t\ndescription: d\ndate: 2026-01-01\ntags:\n  - Bad Tag\n---\n",
  })

  const { errors } = runContentCheck({ root, baseline: {} })

  assert.deepEqual(messages(errors), [
    "tags must be a YAML list, not a comma-separated string",
    'Invalid tag "Bad Tag"; use lowercase letters, digits and hyphens',
  ])
})

test("requires a valid frontmatter date for list ordering", (t) => {
  const root = fixture(t, {
    "content/notes/missing.md": "---\ntitle: t\ndescription: d\ntags:\n  - ok\n---\n",
    "content/notes/bad.md": "---\ntitle: t\ndescription: d\ndate: 2026/01/01\ntags:\n  - ok\n---\n",
  })

  const { errors } = runContentCheck({ root, baseline: {} })

  const dateErrors = messages(errors).filter((message) => message.includes("valid date"))
  assert.equal(dateErrors.length, 2, `unexpected errors: ${messages(errors)}`)

  const ok = fixture(t, {
    "content/notes/ok.md":
      "---\ntitle: t\ndescription: d\ndate: 2026-01-01 10:30:00\ntags:\n  - ok\n---\n",
  })
  assert.deepEqual(runContentCheck({ root: ok, baseline: {} }).errors, [])
})
