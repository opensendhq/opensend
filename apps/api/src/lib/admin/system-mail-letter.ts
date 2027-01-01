import { ADMIN_SQL } from '#api/constants/admin-data'
import { DASHBOARD_SYSTEM_LETTER_SAMPLES } from '#api/constants/dashboard-system-mail'
import { adminRow } from '#api/lib/admin/reads'
import { adminMissing } from '#api/lib/admin/refusal'
import {
  adminSystemMailLetterTotals,
  adminSystemMailsWithin,
} from '#api/lib/admin/system-mail-summary'
import { systemBrandOf, systemLetterBody } from '#api/lib/dashboard/system-mail'
import type { AdminPorts } from '#api/types/interfaces/admin'
import type { AdminSystemMailLetterBody } from '#api/types/interfaces/admin-contract'
import type { AdminSystemMailTotalsRecord, AdminWindow } from '#api/types/interfaces/admin-data'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'

export const adminSystemMailLetter = async (
  db: DashboardSqlDatabase,
  ports: AdminPorts | null,
  id: string,
  window: AdminWindow,
): Promise<AdminSystemMailLetterBody> => {
  const sample = DASHBOARD_SYSTEM_LETTER_SAMPLES.find(({ letter }) => letter.id === id)
  if (!sample) throw adminMissing()
  const where = adminSystemMailsWithin(window, id)
  const [record, { subject, html, text }] = await Promise.all([
    adminRow<AdminSystemMailTotalsRecord>(
      db,
      `${ADMIN_SQL.SYSTEM_MAIL_TOTALS}${where.sql}`,
      where.values,
    ),
    systemLetterBody(
      sample.letter,
      systemBrandOf({ appUrl: ports?.appUrl ?? null }),
      sample.values,
    ),
  ])
  return { ...adminSystemMailLetterTotals(id, record ? [record] : []), subject, html, text }
}
