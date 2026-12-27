import { DASHBOARD_ALL_DOMAINS, DASHBOARD_TEST_MODE_LABEL } from '@/constants/dashboard'
import { DASHBOARD_MODES } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_ACCESS_LABELS } from '@/constants/dashboard-live'
import { dashboardAgo, dashboardDay } from '@/lib/dashboard-format'
import type { DashboardApiKey } from '@/types/types/dashboard-api'
import type { DashboardKey } from '@/types/interfaces/dashboard'

export const keyRowOf = (key: DashboardApiKey): DashboardKey => ({
  id: key.id,
  name: key.name,
  token: key.preview,
  permission:
    key.mode === DASHBOARD_MODES.TEST
      ? DASHBOARD_TEST_MODE_LABEL()
      : DASHBOARD_ACCESS_LABELS[key.access]?.(),
  domain: key.domain ?? DASHBOARD_ALL_DOMAINS(),
  lastUsed: dashboardAgo(key.lastUsedAt),
  created: dashboardDay(key.createdAt),
})
