import { dashboardCountLabel } from '@/lib/dashboard-format'
import type { DashboardCountBadgeProps } from '@/types/interfaces/dashboard-live'
import { Badge } from '@repo/ui/components/badge'
import { Skeleton } from '@repo/ui/components/skeleton'

export function DashboardCountBadge({ count, failed, one, many }: DashboardCountBadgeProps) {
  if (failed) return <Badge variant="warning">Unavailable</Badge>
  if (count === undefined) {
    return <Skeleton role="status" aria-label={`Counting ${many}`} className="h-5 w-16 rounded-full" />
  }
  return <Badge variant="neutral">{dashboardCountLabel(count, one, many)}</Badge>
}
