import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, resolveRelative } from "../util/path"
import { byDateAndAlphabetical } from "./PageList"

interface Options {
  tag?: string
  limit?: number
}

const WORKFLOW_SLUGS = ["blog", "notes"]

export function isWorkflowArticle(file: QuartzComponentProps["allFiles"][number], tag: string) {
  const slug = file.slug ?? ""
  return (
    WORKFLOW_SLUGS.some((folder) => slug.startsWith(`${folder}/`)) &&
    !slug.endsWith("/index") &&
    file.frontmatter?.draft !== true &&
    file.frontmatter?.tags?.includes(tag) === true
  )
}

export function getWorkflowArticles(
  allFiles: QuartzComponentProps["allFiles"],
  tag: string,
  limit?: number,
) {
  const articles = allFiles
    .filter((file) => isWorkflowArticle(file, tag))
    .sort(byDateAndAlphabetical())
  return limit ? articles.slice(0, limit) : articles
}

export function WorkflowArticleList({
  articles,
  slug,
}: {
  articles: QuartzComponentProps["allFiles"]
  slug: FullSlug
}) {
  return (
    <ul class="workflow-article-list">
      {articles.map((article) => (
        <li>
          <a href={resolveRelative(slug, article.slug as FullSlug)} class="internal">
            {article.frontmatter?.title}
          </a>
          <span class="workflow-article-category">
            {article.slug?.startsWith("blog/") ? "博客" : "笔记"}
          </span>
          {article.description && <p>{article.description}</p>}
        </li>
      ))}
    </ul>
  )
}

export default ((userOpts?: Options) => {
  const WorkflowArticles: QuartzComponent = ({ allFiles, fileData }: QuartzComponentProps) => {
    const tag = userOpts?.tag ?? "workflow"
    const articles = getWorkflowArticles(allFiles, tag, userOpts?.limit)
    return (
      <div class="workflow-articles">
        <WorkflowArticleList articles={articles} slug={fileData.slug!} />
        <p class="workflow-articles-more">
          <a href={resolveRelative(fileData.slug!, `tags/${tag}` as FullSlug)} class="internal">
            查看全部 #{tag} 文章 →
          </a>
        </p>
      </div>
    )
  }

  WorkflowArticles.css = `
.workflow-articles > ul {
  padding-left: 1.25rem;
}

.workflow-article-category {
  margin-left: 0.5rem;
  color: var(--ds-color-text-muted);
  font-size: 0.75rem;
}

.workflow-article-list p {
  margin: 0.25rem 0 0 !important;
  color: var(--ds-color-text-secondary);
  font-size: 0.9rem;
}

.workflow-articles > ul > li {
  margin: 0.65rem 0;
}

.workflow-articles > ul > li > span {
  color: var(--ds-color-text-secondary);
}

.workflow-articles-more {
  margin-top: 1rem !important;
  font-size: 0.9rem;
}
`

  return WorkflowArticles
}) satisfies QuartzComponentConstructor<Options>
