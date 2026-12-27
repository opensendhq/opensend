import {
  DASHBOARD_LAYOUT_ROUTE_ID,
  DASHBOARD_OPENING_ASKED_MS,
  DASHBOARD_OPENING_FILE_JOIN,
  DASHBOARD_OPENING_ID,
  DASHBOARD_ROOT_ROUTE_ID,
} from '@/constants/dashboard-opening-place'
import type {
  DashboardOpeningPage,
  DashboardOpeningPlan,
  DashboardRouteFiles,
  DashboardRouteManifest,
} from '@/types/interfaces/dashboard-openings'
import { DASHBOARD_OPENING_FRAME, DASHBOARD_OPENINGS } from '@/constants/dashboard-openings'
import type { DashboardOpeningAsks } from '@/types/types/dashboard-openings'
import { dashboardReads } from '@repo/client/lib/dashboard-reads'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { BACKEND_URL } from '@repo/ui/constants/urls'
import { QueryClient } from '@tanstack/react-query'

const apiAddress = (): string => `${BACKEND_URL}${API_PATHS.DASHBOARD_TRPC}/`

const asked = async (...asks: DashboardOpeningAsks[]): Promise<string[]> => {
  const addresses: string[] = []
  const reads = dashboardReads((address) => {
    addresses.push(address.slice(apiAddress().length))
    return Promise.race<Response>([])
  }, new QueryClient())
  for (const each of asks) each(reads, DASHBOARD_OPENING_ID)
  await new Promise((resolve) => setTimeout(resolve, DASHBOARD_OPENING_ASKED_MS))
  return addresses
}

const askedBesides = async (frame: string, asks: DashboardOpeningAsks): Promise<string[]> =>
  (await asked(DASHBOARD_OPENING_FRAME, asks)).filter((address) => address !== frame)

const asksOf = async (path: string, frame: string): Promise<Partial<DashboardOpeningPage>> => {
  const opening = DASHBOARD_OPENINGS.find((entry) => entry.path === path)
  if (!opening) return {}
  const tabs = await Promise.all(
    Object.entries(opening.tabs ?? {}).map(async ([tab, asks]) => [
      tab,
      asks && (await askedBesides(frame, asks)),
    ]),
  )
  return {
    asks: await askedBesides(frame, opening.asks),
    tabs: opening.tabs && Object.fromEntries(tabs),
  }
}

const filesOf = (route: DashboardRouteFiles | undefined): string[] =>
  route
    ? [route.module, ...(route.imports ?? [])].flatMap(
        (file) => file.split(APP_PATHS.BUILT_ASSETS)[1] ?? [],
      )
    : []

export const dashboardOpeningPlanOf = async ({
  routes,
}: DashboardRouteManifest): Promise<DashboardOpeningPlan> => {
  const [frame = '', ...asks] = await asked(DASHBOARD_OPENING_FRAME)
  const linked = new Set(filesOf(routes[DASHBOARD_ROOT_ROUTE_ID]))
  const places = new Map<string, number>()
  const placeOf = (file: string): number => {
    const place = places.get(file) ?? places.size
    places.set(file, place)
    return place
  }
  const pages = Object.values(routes).map(async (route) => {
    if (!route?.path || route.path.includes('*')) return []
    const early = await asksOf(route.path, frame)
    const shell = early.asks ? filesOf(routes[DASHBOARD_LAYOUT_ROUTE_ID]) : []
    const needed = new Set([...shell, ...filesOf(route)])
    const files = [...needed].filter((file) => !linked.has(file)).map(placeOf)
    return [{ path: route.path, files, ...early }]
  })
  return {
    api: apiAddress(),
    frame,
    asks,
    folder: APP_PATHS.BUILT_ASSETS,
    pages: (await Promise.all(pages)).flat(),
    files: [...places.keys()].join(DASHBOARD_OPENING_FILE_JOIN),
  }
}
