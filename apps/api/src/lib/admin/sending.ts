import { ADMIN_NO_SENDING } from '#api/constants/admin-data'
import { adminNumber } from '#api/lib/admin/reads'
import type {
  AdminSendingBody,
  AdminSendingCounts,
  AdminSendingDay,
} from '#api/types/interfaces/admin-contract'
import type {
  AdminSendingCountsRecord,
  AdminSendingRecord,
} from '#api/types/interfaces/admin-data'

export const adminSendingCounts = (record: AdminSendingCountsRecord): AdminSendingCounts => ({
  sent: adminNumber(record.sent),
  delivered: adminNumber(record.delivered),
  opened: adminNumber(record.opened),
  clicked: adminNumber(record.clicked),
  bounced: adminNumber(record.bounced),
  complained: adminNumber(record.complained),
})

const added = (sum: AdminSendingCounts, counts: AdminSendingCounts): AdminSendingCounts => ({
  sent: sum.sent + counts.sent,
  delivered: sum.delivered + counts.delivered,
  opened: sum.opened + counts.opened,
  clicked: sum.clicked + counts.clicked,
  bounced: sum.bounced + counts.bounced,
  complained: sum.complained + counts.complained,
})

export const adminSendingTotals = (records: AdminSendingCountsRecord[]): AdminSendingCounts =>
  records.map(adminSendingCounts).reduce(added, ADMIN_NO_SENDING)

export const adminSendingOf = (records: AdminSendingRecord[], days: string[]): AdminSendingBody => {
  const held = new Map<string, AdminSendingCounts>()
  for (const record of records) {
    if (record.day) held.set(record.day, adminSendingCounts(record))
  }
  const filled: AdminSendingDay[] = days.map((day) => ({
    day,
    ...(held.get(day) ?? ADMIN_NO_SENDING),
  }))
  return { days: filled, totals: filled.reduce<AdminSendingCounts>(added, ADMIN_NO_SENDING) }
}
