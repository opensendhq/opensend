import {
  DASHBOARD_VISIT_CAMPAIGN_PARAMS,
  DASHBOARD_VISIT_PIXEL_RATIO_MAX,
  DASHBOARD_VISIT_SCREEN_MAX,
  DASHBOARD_VISIT_SEARCH_MAX,
  DASHBOARD_VISIT_TEXT_MAX,
} from '@repo/api/constants/dashboard-visits'
import { valuesOf } from '@repo/api/constants/sets'
import type { DashboardVisitInput } from '@repo/api/types/interfaces/dashboard-visits'

const sizeOf = (value: number | undefined): number | undefined =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= DASHBOARD_VISIT_SCREEN_MAX
    ? value
    : undefined

const ratioOf = (value: number | undefined): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= DASHBOARD_VISIT_PIXEL_RATIO_MAX
    ? value
    : undefined

const textOf = (value: string | undefined, max: number): string | undefined =>
  value ? value.slice(0, max) : undefined

const campaignOf = (search: string): string | undefined => {
  const given = new URLSearchParams(search)
  const kept = new URLSearchParams(
    valuesOf(DASHBOARD_VISIT_CAMPAIGN_PARAMS).flatMap((name) => {
      const value = given.get(name)
      return value ? [[name, value]] : []
    }),
  )
  return textOf(kept.toString(), DASHBOARD_VISIT_SEARCH_MAX)
}

const zoneOf = (): string | undefined => {
  try {
    return textOf(Intl.DateTimeFormat().resolvedOptions().timeZone, DASHBOARD_VISIT_TEXT_MAX)
  } catch {
    return undefined
  }
}

export const visitOf = (
  path: string,
  search: string,
  previous: string | null,
): DashboardVisitInput => {
  const entry = previous === null
  return {
    path: path.slice(0, DASHBOARD_VISIT_SEARCH_MAX),
    entry,
    ...(entry
      ? {
          referrer: textOf(document.referrer, DASHBOARD_VISIT_SEARCH_MAX),
          search: campaignOf(search),
        }
      : { previous: previous.slice(0, DASHBOARD_VISIT_SEARCH_MAX) }),
    language: textOf(navigator.language, DASHBOARD_VISIT_TEXT_MAX),
    timezone: zoneOf(),
    screenWidth: sizeOf(window.screen?.width),
    screenHeight: sizeOf(window.screen?.height),
    viewportWidth: sizeOf(window.innerWidth),
    viewportHeight: sizeOf(window.innerHeight),
    pixelRatio: ratioOf(window.devicePixelRatio),
    automated: navigator.webdriver === true,
  }
}
