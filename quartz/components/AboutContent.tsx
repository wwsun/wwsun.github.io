import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import type { Root } from "hast"
import { htmlToJsx } from "../util/jsx"
import FeaturedProjects from "./FeaturedProjects"
import WorkflowArticles from "./WorkflowArticles"

interface Options {
  content: QuartzComponent
  tag?: string
  limit?: number
}

export default (({ content, tag = "workflow", limit = 8 }: Options) => {
  const Projects = FeaturedProjects()
  const Workflows = WorkflowArticles({ tag, limit })

  const AboutContent: QuartzComponent = (props: QuartzComponentProps) => {
    const { fileData, tree } = props
    if (fileData.slug !== "about") return content(props)
    if (tree.type !== "root" || !fileData.filePath) return content(props)
    const root = tree as Root

    const classes = fileData.frontmatter?.cssclasses ?? []
    return (
      <article class={["popover-hint", ...classes].join(" ")}>
        <div class="markdown-preview-view markdown-rendered">
          {root.children.map((node) => {
            const marker = node.type === "comment" ? node.value.trim() : null
            if (marker === "featured-projects") return <Projects {...props} />
            if (marker === "workflow-articles") return <Workflows {...props} />
            return htmlToJsx(fileData.filePath!, {
              type: "root",
              children: [node],
            } as Root)
          })}
        </div>
      </article>
    )
  }

  AboutContent.css = [content.css, Projects.css, Workflows.css].filter(Boolean).join("\n")
  AboutContent.beforeDOMLoaded = content.beforeDOMLoaded
  AboutContent.afterDOMLoaded = content.afterDOMLoaded
  return AboutContent
}) satisfies QuartzComponentConstructor<Options>
