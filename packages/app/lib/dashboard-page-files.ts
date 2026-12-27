import type {
  DashboardRoutedWindow,
  DashboardRouteFiles,
} from '@/types/interfaces/dashboard-openings'
import { DASHBOARD_LAYOUT_ROUTE_ID } from '@/constants/dashboard-opening-place'
import { openingPlaceOf, preloadFile } from '@/lib/dashboard-opening-place'
import type { Path } from 'react-router'

const routes = (): DashboardRouteFiles[] => {
  const { __reactRouterManifest }: DashboardRoutedWindow = window
  return Object.values(__reactRouterManifest?.routes ?? {}).flatMap((route) => route ?? [])
}

const preloadRoute = (route: DashboardRouteFiles | undefined): void => {
  for (const file of route ? [route.module, ...(route.imports ?? [])] : []) preloadFile(file)
}

export const preloadDashboardPage = ({ pathname }: Pick<Path, 'pathname'>): void =>
  preloadRoute(openingPlaceOf(routes(), pathname)?.page)

export const preloadFromOutside = ({ pathname }: Pick<Path, 'pathname'>): void => {
  const page = openingPlaceOf(routes(), pathname)?.page
  preloadRoute(page)
  if (page?.parentId !== DASHBOARD_LAYOUT_ROUTE_ID) return
  preloadRoute(routes().find((route) => route.id === DASHBOARD_LAYOUT_ROUTE_ID))
}
