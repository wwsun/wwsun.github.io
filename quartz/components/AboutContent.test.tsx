import assert from "node:assert/strict"
import { test } from "node:test"
import { render } from "preact-render-to-string"
import type { Root } from "hast"
import AboutContent from "./AboutContent"
import type { QuartzComponentProps } from "./types"

function makeProps(slug: string, text: string) {
  return {
    fileData: {
      slug,
      filePath: `${slug}.md`,
      frontmatter: { title: slug, tags: [] },
    },
    tree: {
      type: "root",
      children: [
        {
          type: "element",
          tagName: "p",
          properties: {},
          children: [{ type: "text", value: text }],
        },
      ],
    },
    allFiles: [],
  } as unknown as QuartzComponentProps
}

test("AboutContent preserves regular article bodies", () => {
  const RegularContent = ({ tree }: QuartzComponentProps) => (
    <article class="markdown-rendered">{JSON.stringify(tree)}</article>
  )
  const Body = AboutContent({ content: RegularContent })
  const html = render(<Body {...makeProps("blog/regular-article", "Regular body")} />)

  assert.ok(html.includes("Regular body"))
  assert.ok(html.includes("markdown-rendered"))
})

test("AboutContent replaces About placeholders without dropping adjacent Markdown", () => {
  const Body = AboutContent({ content: () => null })
  const props = makeProps("about", "About introduction")
  const tree = props.tree as unknown as Root
  tree.children.push(
    { type: "comment", value: " featured-projects " },
    { type: "comment", value: " workflow-articles " },
  )
  const html = render(<Body {...props} />)

  assert.ok(html.includes("About introduction"))
  assert.ok(html.includes("featured-projects"))
  assert.ok(html.includes("workflow-articles"))
})
