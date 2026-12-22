interface MutableEmitter {
  name: string
  [key: string]: unknown
}

interface MutablePageType {
  name?: string
  body?: unknown
  [key: string]: unknown
}

interface MutableConfig {
  plugins: {
    pageTypes?: unknown[]
    emitters: MutableEmitter[]
  }
}

export interface SiteLayoutInput {
  defaults: unknown
  byPageType: unknown
}

export function applySiteLayout(
  configInput: unknown,
  layout: SiteLayoutInput,
  folderContent: unknown,
  tagIndexContent: unknown,
  createDispatcher: (layout: SiteLayoutInput) => unknown,
): void {
  const config = configInput as MutableConfig
  const pageTypes = (config.plugins.pageTypes ?? []) as MutablePageType[]

  const folderPage = pageTypes.find((pageType) => pageType.name === "FolderPage")
  if (!folderPage) {
    throw new Error("Quartz config is missing the FolderPage page type")
  }
  if (!("body" in folderPage)) {
    throw new Error("FolderPage page type does not expose a body slot")
  }
  folderPage.body = folderContent

  const tagPage = pageTypes.find((pageType) => pageType.name === "TagPage")
  if (tagPage && "body" in tagPage) {
    tagPage.body = tagIndexContent
  }

  const dispatcherIdx = config.plugins.emitters.findIndex(
    (emitter) => emitter.name === "PageTypeDispatcher",
  )
  if (dispatcherIdx === -1) {
    throw new Error("Quartz config is missing the PageTypeDispatcher emitter")
  }
  config.plugins.emitters[dispatcherIdx] = createDispatcher(layout) as MutableEmitter
}
