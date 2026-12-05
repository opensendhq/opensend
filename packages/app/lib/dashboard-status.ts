import {
  DASHBOARD_STATUS,
  DASHBOARD_STATUS_DEGRADED,
  DASHBOARD_STATUS_DOWN,
  DASHBOARD_STATUS_OFF,
  DASHBOARD_STATUS_UNREACHABLE,
} from '@/constants/dashboard-plan'
import type { DashboardApiService } from '@/types/types/dashboard-api'
import {
  DASHBOARD_SERVICE_IDS,
  DASHBOARD_SERVICE_STATES,
} from '@repo/api/constants/dashboard-sets'
import type { StatusState } from '@repo/ui/types/interfaces/status'

export const dashboardStatusOf = (
  unreachable: boolean,
  services: DashboardApiService[] | undefined,
): StatusState => {
  if (unreachable) return DASHBOARD_STATUS_UNREACHABLE
  const states = services ?? []
  if (states.some((service) => service.state === DASHBOARD_SERVICE_STATES.DOWN)) {
    return DASHBOARD_STATUS_DOWN
  }
  if (states.some((service) => service.state === DASHBOARD_SERVICE_STATES.DEGRADED)) {
    return DASHBOARD_STATUS_DEGRADED
  }
  const sending = states.find((service) => service.id === DASHBOARD_SERVICE_IDS.SENDING)
  return sending?.state === DASHBOARD_SERVICE_STATES.OFF ? DASHBOARD_STATUS_OFF : DASHBOARD_STATUS
}
