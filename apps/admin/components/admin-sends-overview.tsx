import { AdminFigures } from '@/components/admin-figures'
import { AdminLoadFailed } from '@/components/admin-load-failed'
import { AdminSenders } from '@/components/admin-senders'
import { AdminSendingChart } from '@/components/admin-sending-chart'
import { ADMIN_TIGHT_STACK_CLASS, ADMIN_TILES_CLASS } from '@/constants/admin-data'
import { adminSendingFigures } from '@/lib/admin-figures'
import type { AdminSendsOverviewProps } from '@/types/interfaces/admin-data'

export function AdminSendsOverview({
  summary,
  loading,
  failure,
  onRetry,
}: AdminSendsOverviewProps) {
  if (failure) return <AdminLoadFailed message={failure} onRetry={onRetry} />

  const oneDay = summary?.days.length === 1

  return (
    <div className={ADMIN_TIGHT_STACK_CLASS}>
      <AdminFigures
        figures={adminSendingFigures(summary?.totals, summary?.before)}
        loading={loading}
        className={ADMIN_TILES_CLASS}
      />
      {oneDay ? null : <AdminSendingChart sending={summary} />}
      <AdminSenders wide senders={summary?.senders} loading={loading} />
    </div>
  )
}
