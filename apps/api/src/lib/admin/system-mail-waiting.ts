import { ADMIN_SQL } from '#api/constants/admin-data'
import {
  DASHBOARD_NOTICE_KINDS,
  DASHBOARD_NOTICE_LETTERS,
  DASHBOARD_NOTICE_OUTCOMES,
} from '#api/constants/dashboard-notices'
import { valuesOf } from '#api/constants/sets'
import {
  adminIso,
  adminIsoOrNull,
  adminNumber,
  adminRows,
  adminSpellings,
  adminText,
  adminTextOrNull,
  adminTotal,
  adminWhere,
} from '#api/lib/admin/reads'
import type { AdminListBody, AdminSystemMailWaiting } from '#api/types/interfaces/admin-contract'
import type {
  AdminClause,
  AdminSystemMailWaitingInput,
  AdminSystemMailWaitingRecord,
} from '#api/types/interfaces/admin-data'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'

const letterOf = (written: string): string => {
  const kind = valuesOf(DASHBOARD_NOTICE_KINDS).find((known) => known === written)
  return kind ? DASHBOARD_NOTICE_LETTERS[kind].id : written
}

const waitingOf = (
  record: AdminSystemMailWaitingRecord,
  { state }: AdminSystemMailWaitingInput,
): AdminSystemMailWaiting => ({
  id: record.id,
  letter: letterOf(adminText(record.kind)),
  workspace: { id: record.workspaceId, name: adminTextOrNull(record.workspaceName) },
  to: adminText(record.recipient),
  state,
  dueAt: adminIsoOrNull(record.dueAt),
  tries: adminNumber(record.tries),
  updatedAt: adminIso(adminNumber(record.updatedAt)),
})

const searchClauses = (search: string): AdminClause[] => {
  if (!search) return []
  const [lowered, typed, raised, titled] = adminSpellings(search)
  return [
    {
      sql: ADMIN_SQL.SYSTEM_MAIL_WAITING_SEARCH,
      values: [typed, lowered, lowered, typed, raised, titled],
    },
  ]
}

export const adminSystemMailsWaiting = async (
  db: DashboardSqlDatabase,
  input: AdminSystemMailWaitingInput,
): Promise<AdminListBody<AdminSystemMailWaiting>> => {
  const where = adminWhere([
    { sql: ADMIN_SQL.SYSTEM_MAIL_WAITING_SCOPE, values: [] },
    { sql: ADMIN_SQL.SYSTEM_MAIL_WAITING_OUTCOME, values: [input.state] },
    ...(input.state === DASHBOARD_NOTICE_OUTCOMES.SENT
      ? [{ sql: ADMIN_SQL.SYSTEM_MAIL_WAITING_ADDRESSED, values: [] }]
      : []),
    ...(input.workspace
      ? [{ sql: ADMIN_SQL.SYSTEM_MAIL_WAITING_WORKSPACE, values: [input.workspace] }]
      : []),
    ...searchClauses(input.search),
  ])
  const order =
    input.state === DASHBOARD_NOTICE_OUTCOMES.WAITING
      ? ADMIN_SQL.SYSTEM_MAIL_WAITING_NEXT
      : ADMIN_SQL.SYSTEM_MAIL_WAITING_LAST
  const [records, total] = await Promise.all([
    adminRows<AdminSystemMailWaitingRecord>(
      db,
      `${ADMIN_SQL.SYSTEM_MAIL_WAITING}${where.sql}${order}`,
      [...where.values, input.limit, input.offset],
    ),
    adminTotal(db, `${ADMIN_SQL.SYSTEM_MAIL_WAITING_COUNT}${where.sql}`, where.values),
  ])
  return {
    data: records.map((record) => waitingOf(record, input)),
    total,
    limit: input.limit,
    offset: input.offset,
  }
}
