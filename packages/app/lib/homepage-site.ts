import { HOMEPAGE_SITE_MENUS, HOMEPAGE_SITE_PAGES } from '@/constants/homepage-site'
import { SITE_CHANGELOG_TRACK_LINKS } from '@/constants/site-changelog-sets'
import type {
  HomepageSiteLink,
  HomepageSiteMenu,
  HomepageSitePage,
} from '@/types/interfaces/homepage'
import type { SiteMetaExtra } from '@/types/interfaces/site-meta'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { siteSoftware } from '@/lib/site-data'
import { withShareMeta } from '@/lib/site-meta'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { canonicalPath } from '@repo/ui/lib/site-urls'
import type { MetaDescriptor } from 'react-router'

export const homepageSiteLinks = (menu: HomepageSiteMenu): HomepageSiteLink[] => {
  const seen = new Set<string>()
  const links = [
    ...(menu.overview ? [menu.overview] : []),
    ...menu.groups.flatMap((group) => group.links),
    ...menu.cards,
    ...(menu.strip?.links ?? []),
  ]

  return links.filter((link) => {
    const key = keyOf(link)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

const keyOf = (link: HomepageSiteLink): string => link.to ?? link.href ?? link.id

export const homepageFooterLinks = (menu: HomepageSiteMenu): HomepageSiteLink[] => {
  const listed = new Set(
    HOMEPAGE_SITE_MENUS.flatMap((entry) => [
      ...(entry.overview ? [entry.overview] : []),
      ...entry.groups.flatMap((group) => group.links),
    ]).map(keyOf),
  )

  return homepageSiteLinks({
    ...menu,
    cards: menu.cards.filter((card) => !listed.has(keyOf(card))),
    strip: menu.strip
      ? { ...menu.strip, links: menu.strip.links.filter((link) => !listed.has(keyOf(link))) }
      : undefined,
  })
}

export const homepageSitePage = (pathname: string): HomepageSitePage | null => {
  const path = canonicalPath(pathname)
  const owner = HOMEPAGE_SITE_MENUS.find((menu) => menu.overview?.to === path)
  if (owner?.overview) return { link: owner.overview, menu: owner }

  for (const menu of HOMEPAGE_SITE_MENUS) {
    const link = homepageSiteLinks(menu).find((candidate) => candidate.to === path)
    if (link) return { link, menu }
  }

  const link = HOMEPAGE_SITE_PAGES.find((candidate) => candidate.to === path)
  if (link) return { link }

  const track = SITE_CHANGELOG_TRACK_LINKS.find((candidate) => candidate.to === path)
  if (!track) return null
  const parent = homepageSitePage(APP_PATHS.CHANGELOG)
  return { link: track, menu: parent?.menu, parent: parent?.link }
}

export const homepageSiteSiblings = (page: HomepageSitePage): HomepageSiteLink[] =>
  page.menu
    ? homepageSiteLinks(page.menu).filter(
        (link) => link.to && link.to !== page.link.to && link.to !== page.parent?.to,
      )
    : []

export const homepageSiteMeta = (pathname: string, extra: SiteMetaExtra = {}): MetaDescriptor[] => {
  const page = homepageSitePage(pathname)
  if (!page) return [{ title: PRODUCT_NAME }]

  const path = canonicalPath(pathname)
  const overview = page.menu?.overview

  return withShareMeta(
    pathname,
    [
      { title: m['homepage.meta.page']({ page: page.link.title(), product: PRODUCT_NAME }) },
      { name: 'description', content: extra.description ?? page.link.lede() },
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
        ...(extra.data ?? []),
      ],
    },
  )
}
