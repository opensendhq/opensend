import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { createLog } from '#api/lib/log'
import type {
  DashboardEmailRow,
  DashboardSentRows,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

const log = createLog(DASHBOARD_LOG_SCOPE)

const keptApart = async (
  store: DashboardStore,
  rows: DashboardEmailRow[],
): Promise<DashboardSentRows> => {
  const kept: DashboardSentRows = { added: [], lost: [] }
  for (const row of rows) {
    try {
      if (await store.insert(DASHBOARD_COLLECTIONS.EMAILS, row)) kept.added.push(row)
    } catch (cause) {
      log.error('sent_email_lost', { workspaceId: row.workspaceId, emailId: row.id, cause })
      kept.lost.push(row)
    }
  }
  return kept
}

export const sentRowsKept = async (
  store: DashboardStore,
  rows: DashboardEmailRow[],
): Promise<DashboardSentRows> => {
  if (rows.length === 0) return { added: [], lost: [] }
  try {
    const added = new Set(await store.insertMany(DASHBOARD_COLLECTIONS.EMAILS, rows))
    return { added: rows.filter((row) => added.has(row.id)), lost: [] }
  } catch (cause) {
    log.error('sent_emails_apart', { emails: rows.length, cause })
    return keptApart(store, rows)
  }
}
