import { adminCount } from '@/lib/admin-format'
import type { AdminSharePanelProps } from '@/types/interfaces/admin-data'
import { RankedBars } from '@repo/ui/components/analytics/ranked-bars'
import { Panel } from '@repo/ui/components/overview/panel'
import { Skeleton } from '@repo/ui/components/skeleton'

export function AdminSharePanel({ title, hint, rows, labelOf, loading }: AdminSharePanelProps) {
  return (
    <Panel title={title} hint={hint}>
      {loading ? (
        <Skeleton className="h-40 w-full" />
      ) : (
        <RankedBars
          rows={rows.map((row) => ({ id: row.id, label: labelOf(row.id), value: row.count }))}
          format={adminCount}
        />
      )}
    </Panel>
  )
}
