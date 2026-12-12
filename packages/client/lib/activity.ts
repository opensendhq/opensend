import {
  DASHBOARD_VISIT_CREDENTIALS,
  DASHBOARD_VISIT_HEADERS,
} from '#client/constants/dashboard'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { DASHBOARD_HTTP_METHODS } from '@repo/api/constants/dashboard-sets'
import type { DashboardActivityInput } from '@repo/api/types/interfaces/dashboard-activity'
import { BACKEND_URL } from '@repo/ui/constants/urls'

export const sendActivity = (batch: DashboardActivityInput): void => {
  if (!BACKEND_URL || !batch.events.length) return
  void fetch(`${BACKEND_URL}${API_PATHS.DASHBOARD_ACTIVITY}`, {
    method: DASHBOARD_HTTP_METHODS.POST,
    credentials: DASHBOARD_VISIT_CREDENTIALS,
    keepalive: true,
    headers: DASHBOARD_VISIT_HEADERS,
    body: JSON.stringify(batch),
  }).catch(() => undefined)
}
