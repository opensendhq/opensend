import { adminCount, adminTimePoints } from '@/lib/admin-format'
import type { AdminDayChartProps } from '@/types/interfaces/admin-data'
import { ActivityArea } from '@repo/ui/components/analytics/activity-area'
import { Panel } from '@repo/ui/components/overview/panel'

export function AdminDayChart({ title, hint, days }: AdminDayChartProps) {
  return (
    <Panel title={title} hint={hint}>
      <ActivityArea data={adminTimePoints(days)} label={title} format={adminCount} />
    </Panel>
  )
}
