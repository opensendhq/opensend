import {
  HOMEPAGE_HEALTH_URL,
  HOMEPAGE_STATUS_INCIDENT_NOTE,
  HOMEPAGE_STATUS_MAINTENANCE_NOTE,
  HOMEPAGE_STATUS_TIMEOUT_MS,
} from '@/constants/homepage'
import { statusPageDegraded, statusPageOutage } from '@/lib/status-page'
import type { HomepageHealth, HomepageStatusState } from '@/types/interfaces/homepage'
import type { StatusPageSummary } from '@/types/interfaces/status-page'
import { STATUS_KINDS, STATUS_STATES } from '@repo/ui/constants/status'
import { DASHBOARD_HEALTH_OK } from '@repo/api/constants/dashboard'

export const homepageHealth = async (): Promise<boolean> => {
  try {
    const response = await fetch(HOMEPAGE_HEALTH_URL, {
      signal: AbortSignal.timeout(HOMEPAGE_STATUS_TIMEOUT_MS),
    })
    if (!response.ok) return false
    const body = (await response.json()) as HomepageHealth
    return body.status === DASHBOARD_HEALTH_OK
  } catch {
    return false
  }
}

export const homepageReportedStatus = (
  summary: StatusPageSummary | null,
): HomepageStatusState | null => {
  const outage = statusPageOutage(summary)
  if (outage) {
    return {
      ...STATUS_STATES[STATUS_KINDS.OUTAGE],
      label: () => outage.name,
      note: HOMEPAGE_STATUS_INCIDENT_NOTE,
    }
  }
  const degraded = statusPageDegraded(summary)
  if (degraded) {
    return {
      ...STATUS_STATES[STATUS_KINDS.DEGRADED],
      label: () => degraded.name,
      note: HOMEPAGE_STATUS_INCIDENT_NOTE,
    }
  }
  const maintenance = summary?.maintenances[0]
  if (maintenance) {
    return {
      ...STATUS_STATES[STATUS_KINDS.MAINTENANCE],
      label: () => maintenance.name,
      note: HOMEPAGE_STATUS_MAINTENANCE_NOTE,
    }
  }
  return null
}
