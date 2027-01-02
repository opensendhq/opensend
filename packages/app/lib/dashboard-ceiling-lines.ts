import { DASHBOARD_CEILING_MODES } from '@/constants/dashboard-billing-ceiling'
import { dashboardSettingsCount } from '@/constants/dashboard-settings'
import { dashboardCeilingCents, dashboardCeilingRate } from '@/lib/dashboard-ceiling'
import { dashboardCentsText, dashboardRateText } from '@/lib/dashboard-prices'
import type { DashboardCeilingDraft } from '@/types/interfaces/dashboard-billing'
import type { DashboardApiWorkspace } from '@/types/types/dashboard-api'
import { m } from '@repo/messages/paraglide/messages'

export const dashboardCeilingCostText = (workspace: DashboardApiWorkspace, limit: number): string => {
  const cents = dashboardCeilingCents(workspace, limit)
  return cents === 0 && limit > 0
    ? m['dashboard.usage.lessThan']({ amount: dashboardCentsText(1) })
    : dashboardCentsText(cents)
}

export const dashboardCeilingLine = (workspace: DashboardApiWorkspace): string => {
  const { limit } = workspace.extra
  const rate = dashboardCeilingRate(workspace) ?? 0
  if (limit === null) {
    return workspace.plan.owes
      ? m['dashboard.billingCeiling.stateNoneOwing']()
      : m['dashboard.billingCeiling.stateNone']({ rate: dashboardRateText(rate) })
  }
  if (limit === 0) return m['dashboard.billingCeiling.stateOff']()
  return m['dashboard.billingCeiling.stateNumber']({
    count: dashboardSettingsCount(limit),
    amount: dashboardCeilingCostText(workspace, limit),
  })
}

export const ceilingDraftOf = ({ extra }: DashboardApiWorkspace): DashboardCeilingDraft => {
  if (extra.limit === null) return { mode: DASHBOARD_CEILING_MODES.NONE, digits: '' }
  if (extra.limit === 0) return { mode: DASHBOARD_CEILING_MODES.OFF, digits: '' }
  return { mode: DASHBOARD_CEILING_MODES.NUMBER, digits: String(extra.limit) }
}

export const ceilingValueOf = ({
  mode,
  digits,
}: DashboardCeilingDraft): number | null | undefined => {
  if (mode === DASHBOARD_CEILING_MODES.NONE) return null
  if (mode === DASHBOARD_CEILING_MODES.OFF) return 0
  return digits === '' ? undefined : Number(digits)
}

export const ceilingSavedLine = (limit: number | null): string => {
  if (limit === null) return m['dashboard.billingCeiling.savedNone']()
  if (limit === 0) return m['dashboard.billingCeiling.savedOff']()
  return m['dashboard.billingCeiling.savedNumber']({ count: dashboardSettingsCount(limit) })
}
