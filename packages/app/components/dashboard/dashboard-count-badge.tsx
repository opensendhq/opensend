import { dashboardCountLabel } from '@/lib/dashboard-format'
import type { DashboardCountBadgeProps } from '@/types/interfaces/dashboard-live'
import { m } from '@repo/messages/paraglide/messages'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { Badge } from '@repo/ui/components/badge'
import { Skeleton } from '@repo/ui/components/skeleton'

export function DashboardCountBadge({ count, failed, one, many }: DashboardCountBadgeProps) {
  if (failed) return <Badge variant="warning">{m['dashboard.countBadge.unavailable']()}</Badge>
  if (count === undefined) {
    return <Skeleton role="status" aria-label={m['dashboard.countBadge.counting']({ many })} className="h-5 w-16 rounded-full" />
  }
  return (
    <Badge variant="neutral">
      <AnimatedNumber value={dashboardCountLabel(count, one, many)} />
    </Badge>
  )
}
