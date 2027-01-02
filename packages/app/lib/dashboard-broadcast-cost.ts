import { dashboardSettingsCount } from '@/constants/dashboard-settings'
import { broadcastSendDescription } from '@/constants/dashboard-studio'
import { dashboardCeilingOf } from '@/lib/dashboard-ceiling'
import { dashboardExtraCostText } from '@/lib/dashboard-prices'
import type { DashboardApiWorkspace } from '@/types/types/dashboard-api'
import { DASHBOARD_LIMIT_IDS } from '@repo/api/constants/dashboard'
import { m } from '@repo/messages/paraglide/messages'

export const broadcastCostLine = (
  workspace: DashboardApiWorkspace,
  recipients: number,
): string | null => {
  const { plan, limits, extra } = workspace
  const held = limits.find(({ id }) => id === DASHBOARD_LIMIT_IDS.MARKETING)
  if (plan.extraEmailCents === null || plan.stopsAtLimit || !held) return null
  const count = Math.min(recipients, Math.max(0, held.used + recipients - held.limit))
  if (count === 0) return null
  const ceiling = dashboardCeilingOf(workspace)
  if (ceiling !== null && count > Math.max(0, ceiling - extra.emails)) {
    return m['dashboard.usage.broadcastPastCeiling']({ ceiling: dashboardSettingsCount(ceiling) })
  }
  const amount = dashboardExtraCostText(plan.extraEmailCents, count)
  return count === 1
    ? m['dashboard.usage.broadcastCostsOne']({ amount })
    : m['dashboard.usage.broadcastCosts']({ count: dashboardSettingsCount(count), amount })
}

export const broadcastSendLine = (
  workspace: DashboardApiWorkspace | undefined,
  audience: string,
  recipients: number,
): string => {
  const line = broadcastSendDescription(audience)
  const cost = workspace ? broadcastCostLine(workspace, recipients) : null
  return cost ? `${line} ${cost}` : line
}
