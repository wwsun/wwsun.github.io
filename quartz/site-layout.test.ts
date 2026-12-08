import assert from "node:assert/strict"
import { test } from "node:test"

import { applySiteLayout } from "./site-layout"

function configWith(pageTypes: unknown[], emitters: Array<{ name: string }>) {
  return { plugins: { pageTypes, emitters } }
}

test("applySiteLayout wires FolderContent and the dispatcher", () => {
  const folderContent = () => null
  const dispatcher = { name: "PageTypeDispatcher", wired: true }
  let receivedLayout: unknown
  const config = configWith(
    [{ name: "FolderPage", body: null }, { name: "TagPage" }],
    [{ name: "OtherEmitter" }, { name: "PageTypeDispatcher" }],
  )
  const layout = { defaults: { header: [] }, byPageType: { content: {} } }

  applySiteLayout(config, layout, folderContent, (value) => {
    receivedLayout = value
    return dispatcher
  })

  assert.equal((config.plugins.pageTypes[0] as { body?: unknown }).body, folderContent)
  assert.equal(config.plugins.emitters[1], dispatcher)
  assert.equal(receivedLayout, layout)
})

test("applySiteLayout fails loudly when FolderPage is missing", () => {
  assert.throws(
    () =>
      applySiteLayout(
        configWith([], [{ name: "PageTypeDispatcher" }]),
        { defaults: {}, byPageType: {} },
        () => null,
        () => ({ name: "PageTypeDispatcher" }),
      ),
    /FolderPage/,
  )
})

test("applySiteLayout fails loudly when FolderPage has no body slot", () => {
  assert.throws(
    () =>
      applySiteLayout(
        configWith([{ name: "FolderPage" }], [{ name: "PageTypeDispatcher" }]),
        { defaults: {}, byPageType: {} },
        () => null,
        () => ({ name: "PageTypeDispatcher" }),
      ),
    /body slot/,
  )
})

test("applySiteLayout fails loudly when the dispatcher is missing", () => {
  assert.throws(
    () =>
      applySiteLayout(
        configWith([{ name: "FolderPage", body: () => null }], []),
        { defaults: {}, byPageType: {} },
        () => null,
        () => ({ name: "PageTypeDispatcher" }),
      ),
    /PageTypeDispatcher/,
  )
})
