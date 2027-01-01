import { SITE_META_COPY } from '@/constants/site-meta-copy'
import { homepageSitePage } from '@/lib/homepage-site'
import { siteFreeTool, siteSoftware } from '@/lib/site-data'
import { withShareMeta } from '@/lib/site-meta'
import { siteToolAt } from '@/lib/site-tools'
import type { SiteMetaExtra } from '@/types/interfaces/site-meta'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { canonicalPath } from '@repo/ui/lib/site-urls'
import type { MetaDescriptor } from 'react-router'

export const homepageSiteMeta = (pathname: string, extra: SiteMetaExtra = {}): MetaDescriptor[] => {
  const page = homepageSitePage(pathname)
  if (!page) return [{ title: PRODUCT_NAME }]

  const path = canonicalPath(pathname)
  const overview = page.menu?.overview
  const copy = SITE_META_COPY[path]
  const tool = siteToolAt(path)

  return withShareMeta(
    pathname,
    [
      {
        title: m['homepage.meta.page']({
          page: (copy?.title ?? page.link.title)(),
          product: PRODUCT_NAME,
        }),
      },
      {
        name: 'description',
        content: extra.description ?? (copy?.description ?? page.link.lede)(),
      },
      ...(extra.links ?? []),
    ],
    {
      trail: [
        ...(overview?.to && overview.to !== path
          ? [{ name: overview.title(), path: overview.to }]
          : []),
        ...(page.parent?.to ? [{ name: page.parent.title(), path: page.parent.to }] : []),
        { name: page.link.title(), path },
      ],
      modified: extra.modified,
      data: [
        ...(path === APP_PATHS.PRICING
          ? [siteSoftware(m['homepage.meta.description']({ product: PRODUCT_NAME }))]
          : []),
        ...(tool ? [siteFreeTool(path, tool.title(), tool.description())] : []),
        ...(extra.data ?? []),
      ],
    },
  )
}
