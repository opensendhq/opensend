import type { DashboardPlanBadgeProps } from '@/types/interfaces/dashboard-workspace'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'

export function DashboardPlanBadge({ plan }: DashboardPlanBadgeProps) {
  if (plan.onHold) {
    const { name } = plan.onHold
    return <Badge variant="danger">{m['dashboard.settingsBilling.onHold']({ name })}</Badge>
  }
  if (plan.owes) {
    return <Badge variant="danger">{m['dashboard.settingsBilling.paymentDue']()}</Badge>
  }
  if (plan.endsAt) {
    return <Badge variant="warning">{m['dashboard.settingsBilling.ending']()}</Badge>
  }
  return <Badge variant="success">{m['dashboard.settingsBilling.active']()}</Badge>
}
