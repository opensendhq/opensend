import { dashboardSettingsCount } from '@/constants/dashboard-settings'
import { broadcastSendDescription } from '@/constants/dashboard-studio'
import { dashboardCentsText } from '@/lib/dashboard-prices'
import type { DashboardApiWorkspace } from '@/types/types/dashboard-api'
import { DASHBOARD_LIMIT_IDS } from '@repo/api/constants/dashboard'
import { dashboardExtraCents } from '@repo/api/constants/dashboard-plans'
import { m } from '@repo/messages/paraglide/messages'

const costTextOf = (rate: number, count: number): string => {
  const cents = dashboardExtraCents(rate, count)
  return cents === 0
    ? m['dashboard.usage.lessThan']({ amount: dashboardCentsText(1) })
    : dashboardCentsText(cents)
}

export const broadcastCostLine = (
  { plan, limits }: DashboardApiWorkspace,
  recipients: number,
): string | null => {
  const held = limits.find(({ id }) => id === DASHBOARD_LIMIT_IDS.MARKETING)
  if (plan.extraEmailCents === null || plan.stopsAtLimit || !held) return null
  const count = Math.min(recipients, Math.max(0, held.used + recipients - held.limit))
  if (count === 0) return null
  const amount = costTextOf(plan.extraEmailCents, count)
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
