import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, getAllSegmentPrefixes, resolveRelative, simplifySlug } from "../util/path"
import { QuartzPluginData } from "../plugins/vfile"
import { PageList } from "./PageList"
import whitelistJson from "../../content/tags.json"

// Only whitelisted tags are shown on the index page. Body hashtags such as
// `#engineering` or `#1` leak into frontmatter.tags via parseTags; hiding them
// here keeps the curated taxonomy clean without touching source notes.
const whitelist = new Set<string>(whitelistJson as string[])

function isListed(file: QuartzPluginData): boolean {
  return (file as { unlisted?: boolean }).unlisted !== true
}

/**
 * Renders the `/tags` index as a full tag cloud ordered by note count, and each
 * individual tag page as the standard paginated article list.
 */
export default (() => {
  const TagIndexContent: QuartzComponent = (props: QuartzComponentProps) => {
    const { fileData, allFiles } = props
    const slug = fileData.slug

    if (!(slug?.startsWith("tags/") || slug === "tags")) {
      throw new Error(`Component "TagIndexContent" tried to render a non-tag page: ${slug}`)
    }

    const tag = simplifySlug(slug.slice("tags/".length))
    const listed = allFiles.filter(isListed)
    const pagesWithTag = (t: string) =>
      listed.filter((file) =>
        (file.frontmatter?.tags ?? []).flatMap(getAllSegmentPrefixes).includes(t),
      )

    if (tag !== "/") {
      return (
        <div class="tag-index-content">
          <PageList {...props} allFiles={pagesWithTag(tag)} />
        </div>
      )
    }

    const counts = new Map<string, number>()
    for (const file of listed) {
      for (const t of (file.frontmatter?.tags ?? []).flatMap(getAllSegmentPrefixes)) {
        if (t && t.trim() && whitelist.has(t)) counts.set(t, (counts.get(t) ?? 0) + 1)
      }
    }
    const tags = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))

    return (
      <div class="tag-index-content">
        <p class="tag-index-total">共 {tags.length} 个标签，按篇数排序。点击标签查看对应文章。</p>
        <ul class="tag-index-list">
          {tags.map(([t, count]) => (
            <li>
              <a
                href={resolveRelative(slug as FullSlug, `tags/${t}` as FullSlug)}
                class="internal tag-link"
              >
                <span class="tag-index-name">{t}</span>
                <span class="tag-index-count">{count}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  TagIndexContent.css = `
.tag-index-content .tag-index-total {
  color: var(--gray);
  margin-top: 0;
}
.tag-index-list {
  list-style: none;
  padding-left: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.tag-index-list > li {
  margin: 0;
}
.tag-index-list .tag-link {
  display: inline-flex;
  align-items: baseline;
  gap: 0.4rem;
  padding: 0.2rem 0.6rem;
  border-radius: 6px;
  background-color: var(--highlight);
}
.tag-index-count {
  font-size: 0.85em;
  color: var(--gray);
}
`
  return TagIndexContent
}) satisfies QuartzComponentConstructor
