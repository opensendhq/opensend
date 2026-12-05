import { DOCS_NAV, docsPagePath } from '@/constants/docs-nav'
import type { DocsPage } from '@/types/interfaces/docs'
import type { SiteSignpost } from '@/types/interfaces/site-signposts'
import type { Icon } from '@phosphor-icons/react'

export const SITE_SIGNPOSTS_CLASS: string =
  'bg-background grid gap-4 py-10 sm:grid-cols-2 lg:grid-cols-3 lg:py-12'

export const SITE_SIGNPOSTS_PAIRED_CLASS: string = 'lg:grid-cols-2'

export const SITE_SIGNPOST_CARD_CLASS: string =
  'group-hover:border-gray-a8 group-focus-visible:border-gray-a8 h-full transition-hover'

export const SITE_SIGNPOST_ACTION_CLASS: string =
  'text-foreground mt-3 inline-flex items-center gap-1.5 text-[14px] font-medium'

const docsGroupLabel = (path: string): string =>
  DOCS_NAV.flatMap((tab) => tab.groups)
    .find((group) => group.items.some((item) => item.to === path))
    ?.label() ?? ''

export const siteDocsSignpost = (
  page: DocsPage,
  icon: Icon,
  action: () => string,
): SiteSignpost => {
  const to = docsPagePath(page.slug)

  return {
    id: to,
    icon,
    label: () => docsGroupLabel(to),
    title: () => page.title,
    lede: () => page.lede,
    action,
    to,
  }
}
