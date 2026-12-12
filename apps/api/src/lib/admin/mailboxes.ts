import { ADMIN_CHOICES, ADMIN_EMAIL_MAX } from '#api/constants/admin-contract'
import { ADMIN_ADDRESS_AT, ADMIN_SQL } from '#api/constants/admin-data'
import { adminDomainRecordOf } from '#api/lib/admin/domains'
import {
  adminField,
  adminIso,
  adminIsoOrNull,
  adminJson,
  adminNumber,
  adminRow,
  adminRows,
  adminSpellings,
  adminText,
  adminTextOrNull,
  adminTotal,
  adminWhere,
} from '#api/lib/admin/reads'
import { adminMissing } from '#api/lib/admin/refusal'
import type {
  AdminListBody,
  AdminMailboxBody,
  AdminMailboxRow,
  AdminReceivedRow,
} from '#api/types/interfaces/admin-contract'
import type {
  AdminClause,
  AdminDomainRecordRow,
  AdminMailboxRecord,
  AdminMailboxesInput,
  AdminReceivedInput,
  AdminReceivedRecord,
} from '#api/types/interfaces/admin-data'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'

const nameOf = (record: AdminDomainRecordRow): string =>
  adminText(adminField(adminJson(record.data), 'name')).toLowerCase()

const scopeOf = (record: AdminDomainRecordRow): AdminClause => ({
  sql: ADMIN_SQL.MAILBOX_SCOPE,
  values: [record.workspaceId, nameOf(record)],
})

const windowClauses = (input: AdminMailboxesInput | AdminReceivedInput): AdminClause[] =>
  input.window
    ? [
        { sql: ADMIN_SQL.MAILBOX_SINCE, values: [input.window.from] },
        { sql: ADMIN_SQL.MAILBOX_UNTIL, values: [input.window.to] },
      ]
    : []

const mailboxOf = (record: AdminMailboxRecord): AdminMailboxRow => ({
  address: adminText(record.address),
  received: adminNumber(record.received),
  spam: adminNumber(record.spam),
  firstAt: adminIso(adminNumber(record.firstAt)),
  lastAt: adminIso(adminNumber(record.lastAt)),
})

export const adminMailboxes = async (
  db: DashboardSqlDatabase,
  id: string,
  input: AdminMailboxesInput,
): Promise<AdminListBody<AdminMailboxRow>> => {
  const record = await adminDomainRecordOf(db, id)
  const where = adminWhere([
    scopeOf(record),
    ...(input.search
      ? [{ sql: ADMIN_SQL.MAILBOX_SEARCH, values: [input.search.toLowerCase()] }]
      : []),
    ...windowClauses(input),
  ])
  const having =
    input.spam === null
      ? ''
      : input.spam === ADMIN_CHOICES.YES
        ? ADMIN_SQL.MAILBOX_SPAM
        : ADMIN_SQL.MAILBOX_NO_SPAM
  const grouped = `${where.sql}${ADMIN_SQL.MAILBOX_GROUP}${having}`
  const [records, total] = await Promise.all([
    adminRows<AdminMailboxRecord>(
      db,
      `${ADMIN_SQL.MAILBOXES}${grouped}${ADMIN_SQL.MAILBOXES_ORDER}`,
      [...where.values, input.limit, input.offset],
    ),
    adminTotal(
      db,
      `${ADMIN_SQL.MAILBOXES_COUNT}${grouped}${ADMIN_SQL.MAILBOXES_COUNT_END}`,
      where.values,
    ),
  ])
  return { data: records.map(mailboxOf), total, limit: input.limit, offset: input.offset }
}

export const adminAddressOf = (address: string, domain: string): string => {
  const text = address.trim().toLowerCase()
  if (!text || text.length > ADMIN_EMAIL_MAX) throw adminMissing()
  if (!domain || !text.endsWith(`${ADMIN_ADDRESS_AT}${domain}`)) throw adminMissing()
  return text
}

export const adminMailbox = async (
  db: DashboardSqlDatabase,
  id: string,
  address: string,
): Promise<AdminMailboxBody> => {
  const record = await adminDomainRecordOf(db, id)
  const domain = nameOf(record)
  const mailbox = adminAddressOf(address, domain)
  const found = await adminRow<AdminMailboxRecord>(db, ADMIN_SQL.MAILBOX_ONE, [
    record.workspaceId,
    domain,
    mailbox,
  ])
  return {
    address: mailbox,
    domainId: record.id,
    domainName: domain,
    workspaceId: record.workspaceId,
    workspaceName: adminTextOrNull(record.workspaceName),
    received: adminNumber(found?.received),
    spam: adminNumber(found?.spam),
    firstAt: adminIsoOrNull(found?.firstAt),
    lastAt: adminIsoOrNull(found?.lastAt),
  }
}

const receivedOf = (record: AdminReceivedRecord): AdminReceivedRow => ({
  id: record.id,
  receivedAt: adminIso(adminNumber(record.createdAt)),
  from: adminText(record.sender),
  fromName: adminTextOrNull(record.senderName),
  to: adminText(record.recipient),
  subject: adminText(record.subject),
  spam: adminNumber(record.spam) === 1,
  size: adminNumber(record.size),
  files: adminNumber(record.files),
  truncated: adminNumber(record.truncated) === 1,
})

const receivedClauses = (record: AdminDomainRecordRow, input: AdminReceivedInput): AdminClause[] => {
  const clauses: AdminClause[] = [scopeOf(record)]
  if (input.mailbox) {
    clauses.push({
      sql: ADMIN_SQL.RECEIVED_MAILBOX,
      values: [adminAddressOf(input.mailbox, nameOf(record))],
    })
  }
  if (input.search) {
    const [lowered, typed, raised, titled] = adminSpellings(input.search)
    clauses.push({
      sql: ADMIN_SQL.RECEIVED_SEARCH,
      values: [typed, lowered, typed, raised, titled, lowered, lowered, lowered],
    })
  }
  if (input.spam) {
    clauses.push({
      sql: input.spam === ADMIN_CHOICES.YES ? ADMIN_SQL.RECEIVED_SPAM : ADMIN_SQL.RECEIVED_NOT_SPAM,
      values: [],
    })
  }
  if (input.files) {
    clauses.push({
      sql:
        input.files === ADMIN_CHOICES.YES ? ADMIN_SQL.RECEIVED_FILES : ADMIN_SQL.RECEIVED_NO_FILES,
      values: [],
    })
  }
  return [...clauses, ...windowClauses(input)]
}

export const adminReceived = async (
  db: DashboardSqlDatabase,
  id: string,
  input: AdminReceivedInput,
): Promise<AdminListBody<AdminReceivedRow>> => {
  const record = await adminDomainRecordOf(db, id)
  const where = adminWhere(receivedClauses(record, input))
  const [records, total] = await Promise.all([
    adminRows<AdminReceivedRecord>(
      db,
      `${ADMIN_SQL.RECEIVED}${where.sql}${ADMIN_SQL.RECEIVED_ORDER}`,
      [...where.values, input.limit, input.offset],
    ),
    adminTotal(db, `${ADMIN_SQL.RECEIVED_COUNT}${where.sql}`, where.values),
  ])
  return { data: records.map(receivedOf), total, limit: input.limit, offset: input.offset }
}
