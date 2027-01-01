import { HOMEPAGE_SITE_LINKS } from '@/constants/homepage-features'
import { docsPagePath } from '@/constants/docs-nav'
import type { DocsPageHead } from '@/types/interfaces/docs'
import type { SiteLinkCell } from '@/types/interfaces/site'
import type { HomepageIcon } from '@/types/types/homepage'

export const siteToolDocsCell = (head: DocsPageHead, icon: HomepageIcon): SiteLinkCell => ({
  id: `docs-${head.slug}`,
  to: docsPagePath(head.slug),
  title: head.title,
  lede: head.lede,
  icon,
})

export const siteToolFeatureCells = (...ids: string[]): SiteLinkCell[] =>
  ids.flatMap((id) => {
    const link = HOMEPAGE_SITE_LINKS.find((entry) => entry.id === id)
    return link?.to
      ? [
          {
            id: `feature-${id}`,
            to: link.to,
            title: link.title(),
            lede: link.lede(),
            icon: link.icon,
          },
        ]
      : []
  })
