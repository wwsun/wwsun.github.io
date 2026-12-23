import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { ContentBody } from "@quartz-community/content-page"
import {
  ArticleSource,
  AboutContent,
  ConditionalRender,
  Flex,
  FolderContent,
  HeaderLinks,
  RecentPosts,
  TagIndexContent,
  TopNav,
} from "./quartz/components"
import { PageTypeDispatcher } from "./quartz/plugins/pageTypes"
import { applySiteLayout } from "./quartz/site-layout"

const config = await loadQuartzConfig()
const baseLayout = await loadQuartzLayout()

const topNav = TopNav()
const articleSource = ArticleSource()
const headerActions = Flex({
  components: [
    ...(baseLayout.defaults.header ?? []).map((Component) => ({ Component })),
    { Component: HeaderLinks() },
  ],
  gap: "0.75rem",
})
const sharedHeader = [topNav, headerActions]
const aboutContent = AboutContent({ content: ContentBody(), tag: "workflow", limit: 8 })

const homeAfterBody = [
  ConditionalRender({
    component: RecentPosts({
      title: "首页",
      limit: 30,
      showCategory: true,
      filter: (f) =>
        f.slug !== "index" &&
        f.slug !== "about" &&
        !f.slug?.endsWith("/index") &&
        !f.frontmatter?.noindex &&
        !f.slug?.startsWith("templates/"),
    }),
    condition: (page) => page.fileData.slug === "index",
  }),
]

export const layout = await loadQuartzLayout({
  defaults: {
    header: sharedHeader,
    beforeBody: [...(baseLayout.defaults.beforeBody ?? []), articleSource],
    afterBody: [...(baseLayout.defaults.afterBody ?? []), ...homeAfterBody],
  },
  byPageType: {
    content: {
      header: sharedHeader,
      pageBody: aboutContent,
      beforeBody: [...(baseLayout.byPageType.content?.beforeBody ?? []), articleSource],
      afterBody: [...(baseLayout.byPageType.content?.afterBody ?? []), ...homeAfterBody],
    },
    folder: {
      header: sharedHeader,
    },
    tag: {
      header: sharedHeader,
    },
    "404": {
      header: sharedHeader,
    },
    bases: {
      header: sharedHeader,
    },
  },
})

// Replace FolderPage body and PageTypeDispatcher layout with the site customizations.
applySiteLayout(config, layout, FolderContent, TagIndexContent, (siteLayout) =>
  PageTypeDispatcher({
    defaults: siteLayout.defaults as typeof layout.defaults,
    byPageType: siteLayout.byPageType as typeof layout.byPageType,
  }),
)

export default config
