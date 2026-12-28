import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import type { DashboardApiThreadEmail } from '@/types/types/dashboard-api'
import { DASHBOARD_INBOX_DIRECTIONS } from '@repo/api/constants/dashboard-inboxes'

export const threadEmailPath = ({
  id,
  direction,
}: Pick<DashboardApiThreadEmail, 'id' | 'direction'>): string =>
  dashboardPath(
    direction === DASHBOARD_INBOX_DIRECTIONS.INBOUND
      ? DASHBOARD_SCREENS.RECEIVED_EMAIL
      : DASHBOARD_SCREENS.EMAIL,
    id,
  )
