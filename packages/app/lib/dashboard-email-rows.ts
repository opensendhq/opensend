import type { DashboardApiEmailSummary, DashboardApiSuppression } from '@/types/types/dashboard-api'
import { DASHBOARD_EMAIL_STATUSES, DASHBOARD_MODES } from '@repo/api/constants/dashboard-sets'
import type { DashboardSuppressed } from '@/types/interfaces/dashboard-lists'
import type { DesignSystemEmailRow } from '@/types/interfaces/design-system'
import { dashboardAgo, dashboardMoment } from '@/lib/dashboard-format'
import { DASHBOARD_EMAIL_LOOKS } from '@/constants/dashboard-live'

export const emailRowOf = (email: DashboardApiEmailSummary): DesignSystemEmailRow => ({
  id: email.id,
  to: email.to.join(', '),
  subject: email.subject,
  status: DASHBOARD_EMAIL_LOOKS()[email.status].badge,
  statusLabel: DASHBOARD_EMAIL_LOOKS()[email.status].label,
  sent:
    email.status === DASHBOARD_EMAIL_STATUSES.SCHEDULED && email.scheduledAt
      ? dashboardMoment(email.scheduledAt)
      : dashboardAgo(email.createdAt),
  test: email.mode === DASHBOARD_MODES.TEST,
  scheduled: email.status === DASHBOARD_EMAIL_STATUSES.SCHEDULED,
})

export const suppressedRowOf = (row: DashboardApiSuppression): DashboardSuppressed => ({
  id: row.id,
  email: row.email,
  reason: row.reason,
  detail: row.detail ?? '',
  removable: row.removable,
  added: dashboardAgo(row.createdAt),
})
