import type { DashboardSenderLook } from '@/types/interfaces/dashboard-thread'
import { DASHBOARD_SENDER_CHECKS } from '@repo/api/constants/dashboard-inbound'
import type { DashboardSenderCheck } from '@repo/api/types/types/dashboard-inbound'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_SENDER_LOOKS: Partial<Record<DashboardSenderCheck, DashboardSenderLook>> = {
  [DASHBOARD_SENDER_CHECKS.FAILED]: {
    badge: 'warning',
    hint: () => m['dashboard.sender.failedHint'](),
  },
  [DASHBOARD_SENDER_CHECKS.UNKNOWN]: {
    badge: 'neutral',
    hint: () => m['dashboard.sender.unknownHint'](),
  },
}
