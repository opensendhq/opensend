import { homepageSitePage } from '@/lib/homepage-site'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { matchPath } from 'react-router'

const warmDocsPage = (slug: string): void => {
  void import('@/lib/docs-page-loading')
    .then(({ docsPageLoads, docsPageLoading }) => {
      if (docsPageLoads(slug)) void docsPageLoading(slug).catch(() => undefined)
    })
    .catch(() => undefined)
}

export const warmSitePage = (page: string): void => {
  const topic = matchPath(APP_PATHS.DOCS_TOPIC, page)?.params.topic
  if (topic) return warmDocsPage(topic)
  if (!homepageSitePage(page)) return
  void import('@/constants/site-pages')
    .then(({ SITE_PAGE_LOADERS }) => SITE_PAGE_LOADERS[page]?.())
    .catch(() => undefined)
}
