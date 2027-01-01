import { AdminFigures } from '@/components/admin-figures'
import { AdminSendingChart } from '@/components/admin-sending-chart'
import { ADMIN_STACK_CLASS, ADMIN_TILES_CLASS } from '@/constants/admin-data'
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
          className={ADMIN_TILES_CLASS}
        />
        <AdminSendingChart sending={sending} />
      </div>
    </div>
  )
}
