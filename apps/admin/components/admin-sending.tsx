import { AdminDayChart } from '@/components/admin-day-chart'
import { AdminFigures } from '@/components/admin-figures'
import { ADMIN_SHARES_CLASS, ADMIN_STACK_CLASS } from '@/constants/admin-data'
import { adminSendingFigures } from '@/lib/admin-figures'
import type { AdminSendingProps } from '@/types/interfaces/admin-data'
import { m } from '@repo/messages/paraglide/messages'
import { SectionHeading } from '@repo/ui/components/section-heading'

export function AdminSending({ sending, loading, description }: AdminSendingProps) {
  return (
    <div>
      <SectionHeading title={m['admin.workspace.sendingTitle']()} description={description} />
      <div className={ADMIN_STACK_CLASS}>
        <AdminFigures
          figures={adminSendingFigures(sending?.totals)}
          loading={loading}
          className={ADMIN_SHARES_CLASS}
        />
        <AdminDayChart
          title={m['admin.workspace.sentChart']()}
          hint={m['admin.workspace.sentChartHint']()}
          days={(sending?.days ?? []).map((entry) => ({ day: entry.day, value: entry.sent }))}
        />
      </div>
    </div>
  )
}
