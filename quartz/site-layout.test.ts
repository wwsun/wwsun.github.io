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

  applySiteLayout(config, layout, folderContent, () => null, (value) => {
    receivedLayout = value
    return dispatcher
  })

  assert.equal((config.plugins.pageTypes[0] as { body?: unknown }).body, folderContent)
  assert.equal(config.plugins.emitters[1], dispatcher)
  assert.equal(receivedLayout, layout)
})

test("applySiteLayout replaces the TagPage body when present", () => {
  const folderContent = () => null
  const tagIndexContent = () => null
  const dispatcher = { name: "PageTypeDispatcher", wired: true }
  const config = configWith(
    [
      { name: "FolderPage", body: null },
      { name: "TagPage", body: null },
    ],
    [{ name: "PageTypeDispatcher" }],
  )
  const layout = { defaults: { header: [] }, byPageType: { content: {} } }

  applySiteLayout(config, layout, folderContent, tagIndexContent, () => dispatcher)

  assert.equal((config.plugins.pageTypes[1] as { body?: unknown }).body, tagIndexContent)
})

test("applySiteLayout tolerates a missing TagPage", () => {
  const folderContent = () => null
  const dispatcher = { name: "PageTypeDispatcher", wired: true }
  const config = configWith([{ name: "FolderPage", body: null }], [
    { name: "PageTypeDispatcher" },
  ])
  const layout = { defaults: { header: [] }, byPageType: { content: {} } }

  assert.doesNotThrow(() =>
    applySiteLayout(config, layout, folderContent, () => null, () => dispatcher),
  )
})

test("applySiteLayout fails loudly when FolderPage is missing", () => {
  assert.throws(
    () =>
      applySiteLayout(
        configWith([], [{ name: "PageTypeDispatcher" }]),
        { defaults: {}, byPageType: {} },
        () => null,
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
        () => null,
        () => ({ name: "PageTypeDispatcher" }),
      ),
    /PageTypeDispatcher/,
  )
})
