import { DASHBOARD_SETTINGS_TAB_PARAM, DASHBOARD_SETTINGS_VIEW_PARAM } from '@/constants/dashboard'
import type { DashboardSettingsPlace, DashboardSettingsTabEntry } from '@/types/interfaces/dashboard'

export const dashboardSettingsPlaceOf = (
  entry: DashboardSettingsTabEntry | undefined,
  asked?: string | null,
): DashboardSettingsPlace => {
  const views = entry?.views ?? []
  const view = views.find((one) => one.id === asked) ?? views[0]
  return { entry, view: view?.id, viewLabel: view?.label, description: view?.description ?? entry?.description }
}

export const dashboardSettingsPlaceAt = (
  tabs: DashboardSettingsTabEntry[],
  params: URLSearchParams,
): DashboardSettingsPlace =>
  dashboardSettingsPlaceOf(
    tabs.find((tab) => tab.id === params.get(DASHBOARD_SETTINGS_TAB_PARAM)) ?? tabs[0],
    params.get(DASHBOARD_SETTINGS_VIEW_PARAM),
  )
