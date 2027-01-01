import { ADMIN_SENDERS_MAX, ADMIN_SQL } from '#api/constants/admin-data'
import { adminIso, adminRows } from '#api/lib/admin/reads'
import { adminSendingCounts, adminSendingOf, adminSendingTotals } from '#api/lib/admin/sending'
import { adminWorkspaceNames } from '#api/lib/admin/workspaces'
import type { AdminEmailsSummary, AdminSender } from '#api/types/interfaces/admin-contract'
import type {
  AdminSenderRecord,
  AdminSendingRecord,
  AdminWindow,
} from '#api/types/interfaces/admin-data'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'

export const adminSenders = async (
  db: DashboardSqlDatabase,
  { from, to }: Pick<AdminWindow, 'from' | 'to'>,
): Promise<AdminSender[]> => {
  const records = await adminRows<AdminSenderRecord>(db, ADMIN_SQL.SENDERS, [
    from,
    to,
    ADMIN_SENDERS_MAX,
  ])
  const names = await adminWorkspaceNames(
    db,
    records.map(({ id }) => id),
  )
  return records.map((record) => ({
    workspaceId: record.id,
    name: names.get(record.id) ?? null,
    ...adminSendingCounts(record),
  }))
}

export const adminEmailsSummary = async (
  db: DashboardSqlDatabase,
  window: AdminWindow,
): Promise<AdminEmailsSummary> => {
  const { earlier } = window
  const [records, before, senders] = await Promise.all([
    adminRows<AdminSendingRecord>(db, ADMIN_SQL.SENDING_DAYS, [window.from, window.to]),
    adminRows<AdminSendingRecord>(db, ADMIN_SQL.SENDING_DAYS, [earlier.from, earlier.to]),
    adminSenders(db, window),
  ])
  return {
    from: adminIso(window.from),
    to: adminIso(window.to),
    ...adminSendingOf(records, window.days),
    before: adminSendingTotals(before),
    senders,
  }
}
