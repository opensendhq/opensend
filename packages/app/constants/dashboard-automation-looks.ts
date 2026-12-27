import type { DashboardAutomationStatus } from '@repo/api/types/types/dashboard-automations'
import { DASHBOARD_AUTOMATION_STATUSES } from '@repo/api/constants/dashboard-automations'
import type { DashboardStatusLook } from '@/types/interfaces/dashboard-lists'
import { DASHBOARD_WAITING_LOOK } from '@/constants/dashboard-live'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_AUTOMATION_LOOKS = (): Record<
  DashboardAutomationStatus,
  DashboardStatusLook
> => ({
  [DASHBOARD_AUTOMATION_STATUSES.DRAFT]: {
    label: m['dashboard.live.automationLooks.draft.label'](),
    badge: 'neutral',
  },
  [DASHBOARD_AUTOMATION_STATUSES.ACTIVE]: {
    label: m['dashboard.live.automationLooks.active.label'](),
    badge: 'success',
  },
  [DASHBOARD_AUTOMATION_STATUSES.PAUSED]: {
    label: m['dashboard.live.automationLooks.paused.label'](),
    badge: 'warning',
  },
})

export const dashboardAutomationLook = (
  status: DashboardAutomationStatus,
  waiting: boolean | undefined,
): DashboardStatusLook =>
  waiting ? DASHBOARD_WAITING_LOOK() : DASHBOARD_AUTOMATION_LOOKS()[status]
