import { ADMIN_EMAIL_ORIGINS } from '#api/constants/admin-contract'
import { ADMIN_EMAIL_RECIPIENTS_SHOWN, ADMIN_SQL } from '#api/constants/admin-data'
import {
  adminIso,
  adminIsoOrNull,
  adminJson,
  adminNumber,
  adminRows,
  adminSpellings,
  adminText,
  adminTotal,
  adminWhere,
} from '#api/lib/admin/reads'
import type { AdminEmailRow, AdminListBody } from '#api/types/interfaces/admin-contract'
import type {
  AdminClause,
  AdminEmailRecord,
  AdminEmailsInput,
} from '#api/types/interfaces/admin-data'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'
import type { AdminEmailOrigin } from '#api/types/types/admin-contract'

const recipientsOf = (value: unknown): string[] => {
  const list = adminJson(adminText(value))
  if (!Array.isArray(list)) return []
  return list
    .filter((entry): entry is string => typeof entry === 'string')
    .slice(0, ADMIN_EMAIL_RECIPIENTS_SHOWN)
}

const originOf = (record: AdminEmailRecord): AdminEmailOrigin => {
  if (adminNumber(record.automated) === 1) return ADMIN_EMAIL_ORIGINS.AUTOMATION
  if (adminText(record.broadcastId)) return ADMIN_EMAIL_ORIGINS.BROADCAST
  return ADMIN_EMAIL_ORIGINS.API
}

const emailRowOf = (record: AdminEmailRecord): AdminEmailRow => ({
  id: record.id,
  createdAt: adminIso(adminNumber(record.createdAt)),
  from: adminText(record.sender),
  to: recipientsOf(record.recipients),
  recipients: adminNumber(record.recipientCount),
  subject: adminText(record.subject),
  status: adminText(record.status),
  mode: adminText(record.mode),
  domain: adminText(record.domain),
  origin: originOf(record),
  scheduledAt: adminIsoOrNull(record.scheduledAt),
})

const clausesOf = (id: string, input: AdminEmailsInput): AdminClause[] => {
  const clauses: AdminClause[] = [{ sql: ADMIN_SQL.EMAIL_SCOPE, values: [id] }]
  if (input.search) {
    const [lowered, typed, raised, titled] = adminSpellings(input.search)
    clauses.push({
      sql: ADMIN_SQL.EMAIL_SEARCH,
      values: [typed, lowered, typed, raised, titled, lowered, lowered],
    })
  }
  if (input.status) clauses.push({ sql: ADMIN_SQL.EMAIL_STATUS, values: [input.status] })
  if (input.mode) clauses.push({ sql: ADMIN_SQL.EMAIL_MODE, values: [input.mode] })
  if (input.window) {
    clauses.push({ sql: ADMIN_SQL.EMAIL_SINCE, values: [input.window.from] })
    clauses.push({ sql: ADMIN_SQL.EMAIL_UNTIL, values: [input.window.to] })
  }
  return clauses
}

export const adminWorkspaceEmails = async (
  db: DashboardSqlDatabase,
  id: string,
  input: AdminEmailsInput,
): Promise<AdminListBody<AdminEmailRow>> => {
  const where = adminWhere(clausesOf(id, input))
  const [records, total] = await Promise.all([
    adminRows<AdminEmailRecord>(db, `${ADMIN_SQL.EMAILS}${where.sql}${ADMIN_SQL.EMAILS_ORDER}`, [
      ...where.values,
      input.limit,
      input.offset,
    ]),
    adminTotal(db, `${ADMIN_SQL.EMAILS_COUNT}${where.sql}`, where.values),
  ])
  return { data: records.map(emailRowOf), total, limit: input.limit, offset: input.offset }
}
