import {
  DASHBOARD_OPENING_FILE_JOIN,
  DASHBOARD_OPENING_ID,
  DASHBOARD_OPENING_LEAVING,
} from '@/constants/dashboard-opening-place'
import { openingAsksOf, openingPlaceOf, preloadFile } from '@/lib/dashboard-opening-place'
import type { DashboardOpeningPlan } from '@/types/interfaces/dashboard-openings'
import { loadedOverAndOver } from '@/lib/dashboard-opening-loads'
import { askEarly } from '@repo/client/lib/early-answers'

export const open = (plan: DashboardOpeningPlan): void => {
  if (document.documentElement.style.visibility === DASHBOARD_OPENING_LEAVING) return
  const place = openingPlaceOf(plan.pages, window.location.pathname)
  if (!place) return
  const files = plan.files.split(DASHBOARD_OPENING_FILE_JOIN)
  for (const file of place.page.files) preloadFile(`${plan.folder}${files[file]}`)
  const { asks, tabs } = place.page
  if (!asks || loadedOverAndOver()) return
  const page = openingAsksOf({ asks, tabs }, window.location.search) ?? plan.asks
  const id = encodeURIComponent(DASHBOARD_OPENING_ID)
  askEarly([plan.frame, ...page].map((ask) => plan.api + ask.split(id).join(place.id)))
}
