import { homepageSitePage } from '@/lib/homepage-site'
import { sitePageLoading } from '@/lib/site-page-loading'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { canonicalPath } from '@repo/ui/lib/site-urls'
import { matchPath } from 'react-router'

const loadDocsPage = async (slug: string): Promise<void> => {
  const { docsPageLoads, docsPageLoading } = await import('@/lib/docs-page-loading')
  if (docsPageLoads(slug)) await docsPageLoading(slug)
}

export const loadSitePage = async (pathname: string): Promise<void> => {
  const page = canonicalPath(pathname)
  const topic = matchPath(APP_PATHS.DOCS_TOPIC, page)?.params.topic
  if (topic) return loadDocsPage(topic)
  if (!homepageSitePage(page)) return
  const { SITE_PAGE_LOADERS } = await import('@/constants/site-pages')
  const load = SITE_PAGE_LOADERS[page]
  if (load) await sitePageLoading(load)
}

export const warmSitePage = (page: string): void => {
  void loadSitePage(page).catch(() => undefined)
}
