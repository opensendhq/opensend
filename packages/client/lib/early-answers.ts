import type { DashboardOpeningWindow } from '#client/types/interfaces/dashboard-reads'
import { DASHBOARD_EARLY_READ } from '#client/constants/dashboard'
import { dashboardFetch } from '#client/lib/dashboard-fetch'

const wholeAddress = (address: string): string => new URL(address, window.location.origin).href

export const askEarly = (addresses: string[]): void => {
  const opened: DashboardOpeningWindow = window
  opened.openingAnswers = new Map(
    addresses.map((address) => [
      wholeAddress(address),
      dashboardFetch(address, DASHBOARD_EARLY_READ).catch(() => undefined),
    ]),
  )
}

export const earlyAnswer = async (address: string, init: RequestInit): Promise<Response> => {
  const { openingAnswers }: DashboardOpeningWindow = window
  const early = openingAnswers?.get(wholeAddress(address))
  openingAnswers?.delete(wholeAddress(address))
  return (await early) ?? dashboardFetch(address, init)
}
