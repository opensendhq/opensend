import {
  DASHBOARD_DNS_ACCEPT,
  DASHBOARD_DNS_ANSWERED,
  DASHBOARD_DNS_QUOTE,
  DASHBOARD_DNS_SILENT,
  DASHBOARD_DNS_SPLIT,
  DASHBOARD_DNS_TYPE_NUMBERS,
} from '#api/constants/dashboard'
import { DELIVERABILITY_DNS_TIMEOUT_MS, GOOGLE_DNS_ORIGIN } from '#api/constants/deliverability'
import { GOOGLE_DNS_PATHS } from '#api/constants/vendor-paths'
import type { DeliverabilityDnsResponse } from '#api/types/interfaces/deliverability'
import type { DashboardDnsType } from '#api/types/types/dashboard-sets'

export class DashboardDnsFailure extends Error {
  readonly reached: boolean

  constructor(reached: boolean) {
    super(DASHBOARD_DNS_SILENT)
    this.name = 'DashboardDnsFailure'
    this.reached = reached
  }
}

export const isDnsReached = (error: unknown): boolean =>
  error instanceof DashboardDnsFailure && error.reached

export const dashboardDnsLookup = async (
  name: string,
  type: DashboardDnsType,
): Promise<string[]> => {
  const answer = await fetch(
    `${GOOGLE_DNS_ORIGIN}${GOOGLE_DNS_PATHS.RESOLVE}?name=${encodeURIComponent(name)}&type=${type}`,
    {
      headers: { accept: DASHBOARD_DNS_ACCEPT },
      signal: AbortSignal.timeout(DELIVERABILITY_DNS_TIMEOUT_MS),
    },
  )
  if (!answer.ok) throw new DashboardDnsFailure(false)
  const { Status, Answer = [] } = (await answer.json()) as DeliverabilityDnsResponse
  if (!DASHBOARD_DNS_ANSWERED.includes(Status ?? -1)) {
    throw new DashboardDnsFailure(Status !== undefined)
  }
  return Answer.filter(
    (entry) => entry.type === undefined || entry.type === DASHBOARD_DNS_TYPE_NUMBERS[type],
  )
    .map((entry) =>
      (entry.data ?? '').replace(DASHBOARD_DNS_SPLIT, '').replace(DASHBOARD_DNS_QUOTE, '').trim(),
    )
    .filter(Boolean)
}
