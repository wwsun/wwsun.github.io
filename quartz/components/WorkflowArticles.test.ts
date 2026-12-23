import assert from "node:assert/strict"
import { test } from "node:test"
import { isWorkflowArticle } from "./WorkflowArticles"
import type { QuartzPluginData } from "../plugins/vfile"

function article(slug: string, tags: string[], draft = false) {
  return { slug, frontmatter: { title: slug, tags, draft } } as QuartzPluginData
}

test("workflow articles only come from published blog and note pages with the requested tag", () => {
  assert.equal(isWorkflowArticle(article("blog/workflow-case", ["workflow"]), "workflow"), true)
  assert.equal(isWorkflowArticle(article("notes/workflow-case", ["workflow"]), "workflow"), true)
  assert.equal(
    isWorkflowArticle(article("clippings/workflow-case", ["workflow"]), "workflow"),
    false,
  )
  assert.equal(isWorkflowArticle(article("blog/index", ["workflow"]), "workflow"), false)
  assert.equal(isWorkflowArticle(article("blog/other", ["skills"]), "workflow"), false)
  assert.equal(
    isWorkflowArticle(article("blog/workflow-case", ["workflow"], true), "workflow"),
    false,
  )
})
