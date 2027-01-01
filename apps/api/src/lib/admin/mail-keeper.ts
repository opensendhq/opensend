import { ADMIN_SQL } from '#api/constants/admin-data'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { rowTextsOf } from '#api/lib/dashboard/row-text'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'
import type { DashboardSystemMailKeeper } from '#api/types/interfaces/dashboard-system-mail'

export const adminMailKeeper = (db: DashboardSqlDatabase): DashboardSystemMailKeeper => ({
  keep: (row) => {
    const { search, data } = rowTextsOf(DASHBOARD_COLLECTIONS.SYSTEM_MAILS, row)
    return db
      .prepare(ADMIN_SQL.SYSTEM_MAIL_KEEP)
      .bind(row.workspaceId, row.id, row.createdAt, row.updatedAt, search, data)
      .run()
  },
  settle: (id, at, { outcome, failure, providerId }) =>
    db.prepare(ADMIN_SQL.SYSTEM_MAIL_SETTLE).bind(at, at, outcome, failure, providerId, id).run(),
})
