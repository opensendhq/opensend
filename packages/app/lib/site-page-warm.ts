import { homepageSitePage } from '@/lib/homepage-site'

export const warmSitePage = (page: string): void => {
  if (!homepageSitePage(page)) return
  void import('@/constants/site-pages')
    .then(({ SITE_PAGE_LOADERS }) => SITE_PAGE_LOADERS[page]?.())
    .catch(() => undefined)
}
