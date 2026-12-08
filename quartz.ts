import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import {
  ArticleSource,
  ConditionalRender,
  FolderContent,
  RecentPosts,
  TopNav,
} from "./quartz/components"
import { PageTypeDispatcher } from "./quartz/plugins/pageTypes"
import { applySiteLayout } from "./quartz/site-layout"

const config = await loadQuartzConfig()
const baseLayout = await loadQuartzLayout()

const topNav = TopNav()
const articleSource = ArticleSource()
const sharedHeader = [topNav, ...(baseLayout.defaults.header ?? [])]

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
applySiteLayout(config, layout, FolderContent, (siteLayout) =>
  PageTypeDispatcher({
    defaults: siteLayout.defaults as typeof layout.defaults,
    byPageType: siteLayout.byPageType as typeof layout.byPageType,
  }),
)

export default config
