import {
  DASHBOARD_OPENING_ID,
  DASHBOARD_OPENING_ID_SHAPE,
  DASHBOARD_OPENING_LINK_REL,
  DASHBOARD_OPENING_PARAMS,
  DASHBOARD_OPENING_TAB_PARAM,
  DASHBOARD_OPENING_VIEW_PARAM,
  dashboardOpeningView,
} from '@/constants/dashboard-opening-place'
import type {
  DashboardOpeningAt,
  DashboardOpeningPlace,
  DashboardOpeningTabs,
} from '@/types/interfaces/dashboard-openings'

const idIn = (path: string, pathname: string): string => {
  if (!path.endsWith(DASHBOARD_OPENING_ID)) return ''
  const before = path.slice(0, -DASHBOARD_OPENING_ID.length)
  const id = pathname.startsWith(before) ? pathname.slice(before.length) : ''
  return DASHBOARD_OPENING_ID_SHAPE.test(id) ? id : ''
}

export const openingPlaceOf = <Page extends DashboardOpeningAt>(
  pages: Page[],
  pathname: string,
): DashboardOpeningPlace<Page> | null => {
  const still = pages.find((page) => page.path === pathname)
  if (still) return { page: still, id: '' }
  const page = pages.find(({ path }) => path !== undefined && idIn(path, pathname) !== '')
  return page ? { page, id: idIn(page.path ?? '', pathname) } : null
}

export const openingAsksOf = <Asks>(
  page: DashboardOpeningTabs<Asks>,
  search: string,
): Asks | null => {
  const params = new URLSearchParams(search)
  if ([...params.keys()].some((name) => !DASHBOARD_OPENING_PARAMS.includes(name))) return null
  const tab = params.get(DASHBOARD_OPENING_TAB_PARAM) ?? ''
  const view = params.get(DASHBOARD_OPENING_VIEW_PARAM) ?? ''
  const asksAt = (place: string): Asks | undefined =>
    Object.entries(page.tabs ?? {}).find(([name]) => name === place)?.[1]
  return asksAt(dashboardOpeningView(tab, view)) ?? asksAt(tab) ?? page.asks
}

const preloaded = new Set<string>()

export const preloadFile = (href: string): void => {
  if (preloaded.has(href)) return
  preloaded.add(href)
  const link = document.createElement('link')
  link.rel = DASHBOARD_OPENING_LINK_REL
  link.href = href
  document.head.append(link)
}
