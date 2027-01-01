import { adminTimePoints } from '@/lib/admin-format'
import type { AdminSendingBody } from '@repo/api/types/interfaces/admin-contract'
import { m } from '@repo/messages/paraglide/messages'
import type { StackRow, StackSeries } from '@repo/ui/types/types/analytics'

export const adminSendingSeries = (sending: AdminSendingBody | undefined): StackSeries[] => [
  {
    id: 'sent',
    label: m['admin.workspace.sent'](),
    total: sending?.totals.sent ?? 0,
    slot: 0,
  },
  {
    id: 'opened',
    label: m['admin.workspace.opened'](),
    total: sending?.totals.opened ?? 0,
    slot: 1,
  },
  {
    id: 'clicked',
    label: m['admin.workspace.clicked'](),
    total: sending?.totals.clicked ?? 0,
    slot: 2,
  },
]

export const adminSendingRows = (sending: AdminSendingBody | undefined): StackRow[] => {
  const days = sending?.days ?? []
  const points = adminTimePoints(days.map((entry) => ({ day: entry.day, value: entry.sent })))
  return points.map((point, index) => ({
    tick: point.tick,
    tooltipLabel: point.tooltipLabel,
    sent: point.count,
    opened: days[index]?.opened ?? 0,
    clicked: days[index]?.clicked ?? 0,
  }))
}
