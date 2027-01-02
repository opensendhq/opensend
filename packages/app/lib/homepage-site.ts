import {
  HOMEPAGE_FOOTER_FIRST,
  HOMEPAGE_FOOTER_LEGAL,
  HOMEPAGE_FOOTER_MIGRATE,
  HOMEPAGE_FOOTER_SENDING,
  HOMEPAGE_SITE_GROUP_KINDS,
  HOMEPAGE_SITE_MENUS,
  HOMEPAGE_SITE_PAGES,
} from '@/constants/homepage-site'
import { SITE_CHANGELOG_TRACK_LINKS } from '@/constants/site-changelog-sets'
import { SITE_RELATED_COLUMNS } from '@/constants/site'
import { SITE_TOOL_LINKS } from '@/constants/site-tools'
import type {
  HomepageFooterMenu,
  HomepageSiteGroup,
  HomepageSiteLink,
  HomepageSiteMenu,
  HomepageSitePage,
} from '@/types/interfaces/homepage'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { gridRest } from '@repo/ui/lib/grid-rest'
import { canonicalPath } from '@repo/ui/lib/site-urls'

export const homepageSiteLinks = (menu: HomepageSiteMenu): HomepageSiteLink[] => {
  const seen = new Set<string>()
  const links = [
    ...(menu.overview ? [menu.overview] : []),
    ...menu.groups.flatMap((group) => group.links),
    ...menu.cards,
    ...(menu.strip?.links ?? []),
    ...(menu.under ?? []),
  ]

  return links.filter((link) => {
    const key = keyOf(link)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export const homepageNameGroups = (menu: HomepageSiteMenu): HomepageSiteGroup[] =>
  menu.groups.filter((group) => group.kind === HOMEPAGE_SITE_GROUP_KINDS.NAMES)

export const homepageRowGroups = (menu: HomepageSiteMenu): HomepageSiteGroup[] => {
  const groups = menu.groups.filter((group) => group.kind !== HOMEPAGE_SITE_GROUP_KINDS.NAMES)

  return menu.apart
    ? groups
    : [{ id: menu.id, links: homepageSiteLinks({ ...menu, groups, under: undefined }) }]
}

export const homepageMenuLine = (link: HomepageSiteLink): string => (link.menuLine ?? link.lede)()

const keyOf = (link: HomepageSiteLink): string => link.to ?? link.href ?? link.id

export const homepageFooterLinks = (menu: HomepageSiteMenu): HomepageSiteLink[] => {
  const listed = new Set(
    HOMEPAGE_SITE_MENUS.flatMap((entry) => [
      ...(entry.overview ? [entry.overview] : []),
      ...entry.groups.flatMap((group) => group.links),
    ]).map(keyOf),
  )

  const apart = new Set(
    HOMEPAGE_SITE_MENUS.flatMap((entry) => (entry.apart ? (entry.strip?.links ?? []) : [])).map(
      keyOf,
    ),
  )

  const placed = new Set(
    [...Object.values(HOMEPAGE_FOOTER_FIRST).flat(), ...HOMEPAGE_FOOTER_SENDING.links].map(keyOf),
  )

  return homepageSiteLinks({
    ...menu,
    cards: menu.cards.filter((card) => !listed.has(keyOf(card)) && !apart.has(keyOf(card))),
    strip: menu.strip
      ? { ...menu.strip, links: menu.strip.links.filter((link) => !listed.has(keyOf(link))) }
      : undefined,
  }).filter((link) => !link.parent && !placed.has(keyOf(link)))
}

export const homepageFooterMenus = (ids: string[]): HomepageFooterMenu[] => {
  const menus = [
    ...HOMEPAGE_SITE_MENUS.map((menu) => ({
      id: menu.id,
      label: menu.label,
      links: [...(HOMEPAGE_FOOTER_FIRST[menu.id] ?? []), ...homepageFooterLinks(menu)],
    })),
    HOMEPAGE_FOOTER_SENDING,
    HOMEPAGE_FOOTER_MIGRATE,
    HOMEPAGE_FOOTER_LEGAL,
  ]

  return ids.flatMap((id) => menus.filter((menu) => menu.id === id))
}

export const homepageSitePage = (pathname: string): HomepageSitePage | null => {
  const path = canonicalPath(pathname)
  const owner = HOMEPAGE_SITE_MENUS.find((menu) => menu.overview?.to === path)
  if (owner?.overview) return { link: owner.overview, menu: owner }

  for (const menu of HOMEPAGE_SITE_MENUS) {
    const link = homepageSiteLinks(menu).find((candidate) => candidate.to === path)
    if (link) return { link, menu, parent: link.parent }
  }

  const link = HOMEPAGE_SITE_PAGES.find((candidate) => candidate.to === path)
  if (link) return { link }

  const track = SITE_CHANGELOG_TRACK_LINKS.find((candidate) => candidate.to === path)
  const tool = SITE_TOOL_LINKS.find((candidate) => candidate.to === path)
  const child = track ?? tool
  if (!child) return null
  const parent = homepageSitePage(track ? APP_PATHS.CHANGELOG : APP_PATHS.TOOLS)
  return { link: child, menu: parent?.menu, parent: parent?.link }
}

export const homepageSiblingColumns = (count: number): number =>
  SITE_RELATED_COLUMNS.reduce((best, columns) =>
    gridRest(count, columns) < gridRest(count, best) ? columns : best,
  )

export const homepageSiteSiblings = (page: HomepageSitePage): HomepageSiteLink[] =>
  page.menu
    ? homepageSiteLinks(page.menu).filter(
        (link) =>
          link.to &&
          link.to !== page.link.to &&
          link.to !== page.parent?.to &&
          (!link.parent || link.parent.to === page.parent?.to),
      )
    : []
