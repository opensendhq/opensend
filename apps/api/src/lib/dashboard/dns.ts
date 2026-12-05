import { DASHBOARD_DNS_ACCEPT, DASHBOARD_DNS_QUOTE, DASHBOARD_DNS_SPLIT } from '#api/constants/dashboard'
import { DELIVERABILITY_DNS_TIMEOUT_MS, GOOGLE_DNS_ORIGIN } from '#api/constants/deliverability'
import { GOOGLE_DNS_PATHS } from '#api/constants/vendor-paths'
import type { DeliverabilityDnsResponse } from '#api/types/interfaces/deliverability'
import type { DashboardDomainRecordType } from '#api/types/types/dashboard-sets'

export const dashboardDnsLookup = async (
  name: string,
  type: DashboardDomainRecordType,
): Promise<string[]> => {
  try {
    const answer = await fetch(
      `${GOOGLE_DNS_ORIGIN}${GOOGLE_DNS_PATHS.RESOLVE}?name=${encodeURIComponent(name)}&type=${type}`,
      {
        headers: { accept: DASHBOARD_DNS_ACCEPT },
        signal: AbortSignal.timeout(DELIVERABILITY_DNS_TIMEOUT_MS),
      },
    )
    if (!answer.ok) return []
    const data = (await answer.json()) as DeliverabilityDnsResponse
    if (data.Status !== 0 || !data.Answer) return []
    return data.Answer.map((entry) =>
      (entry.data ?? '').replace(DASHBOARD_DNS_SPLIT, '').replace(DASHBOARD_DNS_QUOTE, '').trim(),
    ).filter(Boolean)
  } catch {
    return []
  }
}
