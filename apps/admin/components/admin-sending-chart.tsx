import { ADMIN_CHART_HEIGHT } from '@/constants/admin-data'
import { adminCount } from '@/lib/admin-format'
import { adminSendingRows, adminSendingSeries } from '@/lib/admin-sends'
import type { AdminSendingChartProps } from '@/types/interfaces/admin-data'
import { m } from '@repo/messages/paraglide/messages'
import { EntityStack } from '@repo/ui/components/analytics/entity-stack'
import { Panel } from '@repo/ui/components/overview/panel'

export function AdminSendingChart({ sending }: AdminSendingChartProps) {
  return (
    <Panel
      wide
      title={m['admin.workspace.sendingChart']()}
      hint={m['admin.workspace.sendingChartHint']()}
    >
      <EntityStack
        overlaid
        series={adminSendingSeries(sending)}
        rows={adminSendingRows(sending)}
        height={ADMIN_CHART_HEIGHT}
        format={adminCount}
      />
    </Panel>
  )
}
