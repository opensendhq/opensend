import { ADMIN_CHOICES } from '#api/constants/admin-contract'
import { ADMIN_DOMAIN_EVENTS_MAX, ADMIN_SQL } from '#api/constants/admin-data'
import { DASHBOARD_DOMAIN_STATUSES } from '#api/constants/dashboard-sets'
import { TIME_RANGES } from '#api/constants/ranges'
import {
  adminField,
  adminIso,
  adminIsoOrNull,
  adminJson,
  adminNumber,
  adminRow,
  adminRows,
  adminText,
  adminTextOrNull,
  adminTotal,
  adminWhere,
} from '#api/lib/admin/reads'
import { adminMissing } from '#api/lib/admin/refusal'
import { adminSendingOf } from '#api/lib/admin/sending'
import { adminPresetWindow } from '#api/lib/admin/window'
import type {
  AdminDomainBody,
  AdminDomainEvent,
  AdminDomainRecord,
  AdminDomainRow,
  AdminListBody,
  AdminWorkspaceOwner,
} from '#api/types/interfaces/admin-contract'
import type {
  AdminClause,
  AdminDomainReceivedRecord,
  AdminDomainRecordRow,
  AdminDomainsInput,
  AdminOwnerRecord,
  AdminSendingRecord,
} from '#api/types/interfaces/admin-data'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'

const listOf = (node: unknown): unknown[] => (Array.isArray(node) ? node : [])

const recordOf = (node: unknown): AdminDomainRecord => {
  const priority = adminField(node, 'priority')
  return {
    id: adminText(adminField(node, 'id')),
    type: adminText(adminField(node, 'type')),
    host: adminText(adminField(node, 'host')),
    value: adminText(adminField(node, 'value')),
    priority: typeof priority === 'number' && Number.isFinite(priority) ? priority : null,
    ttl: adminText(adminField(node, 'ttl')),
    status: adminText(adminField(node, 'status')),
  }
}

const eventOf = (node: unknown): AdminDomainEvent => ({
  id: adminText(adminField(node, 'id')),
  title: adminText(adminField(node, 'title')),
  at: adminIso(adminNumber(adminField(node, 'at'))),
  status: adminText(adminField(node, 'status')),
  detail: adminText(adminField(node, 'detail')),
})

const rowOf = (record: AdminDomainRecordRow, data: unknown): AdminDomainRow => {
  const records = listOf(adminField(data, 'records')).map(recordOf)
  return {
    id: record.id,
    name: adminText(adminField(data, 'name')),
    status: adminText(adminField(data, 'status')),
    region: adminText(adminField(data, 'region')),
    workspaceId: record.workspaceId,
    workspaceName: adminTextOrNull(record.workspaceName),
    records: records.length,
    recordsVerified: records.filter((entry) => entry.status === DASHBOARD_DOMAIN_STATUSES.VERIFIED)
      .length,
    receiving: Boolean(adminText(adminField(data, 'platformRouteId'))),
    createdAt: adminIso(adminNumber(record.createdAt)),
  }
}

const clausesOf = (input: AdminDomainsInput): AdminClause[] => {
  const clauses: AdminClause[] = [{ sql: ADMIN_SQL.DOMAIN_SCOPE, values: [] }]
  if (input.search) {
    const lowered = input.search.toLowerCase()
    clauses.push({
      sql: ADMIN_SQL.DOMAIN_SEARCH,
      values: [lowered, input.search, input.search, lowered, input.search],
    })
  }
  if (input.status) clauses.push({ sql: ADMIN_SQL.DOMAIN_STATUS, values: [input.status] })
  if (input.region) clauses.push({ sql: ADMIN_SQL.DOMAIN_REGION, values: [input.region] })
  if (input.receiving) {
    clauses.push({
      sql:
        input.receiving === ADMIN_CHOICES.YES
          ? ADMIN_SQL.DOMAIN_RECEIVING
          : ADMIN_SQL.DOMAIN_NOT_RECEIVING,
      values: [],
    })
  }
  if (input.workspace) clauses.push({ sql: ADMIN_SQL.DOMAIN_WORKSPACE, values: [input.workspace] })
  if (input.window) {
    clauses.push({ sql: ADMIN_SQL.DOMAIN_SINCE, values: [input.window.from] })
    clauses.push({ sql: ADMIN_SQL.DOMAIN_UNTIL, values: [input.window.to] })
  }
  return clauses
}

export const adminDomains = async (
  db: DashboardSqlDatabase,
  input: AdminDomainsInput,
): Promise<AdminListBody<AdminDomainRow>> => {
  const where = adminWhere(clausesOf(input))
  const [records, total] = await Promise.all([
    adminRows<AdminDomainRecordRow>(
      db,
      `${ADMIN_SQL.DOMAINS}${where.sql}${ADMIN_SQL.DOMAINS_ORDER}`,
      [...where.values, input.limit, input.offset],
    ),
    adminTotal(db, `${ADMIN_SQL.DOMAINS_COUNT}${where.sql}`, where.values),
  ])
  return {
    data: records.map((record) => rowOf(record, adminJson(record.data))),
    total,
    limit: input.limit,
    offset: input.offset,
  }
}

const ownerOf = (records: AdminOwnerRecord[]): AdminWorkspaceOwner | null => {
  const [first] = records
  if (!first) return null
  return {
    userId: adminTextOrNull(first.userId),
    name: adminText(first.name),
    email: adminText(first.email),
  }
}

export const adminDomainRecordOf = async (
  db: DashboardSqlDatabase,
  id: string,
): Promise<AdminDomainRecordRow> => {
  const one = adminWhere([{ sql: ADMIN_SQL.DOMAIN_ID, values: [id] }])
  const record = await adminRow<AdminDomainRecordRow>(
    db,
    `${ADMIN_SQL.DOMAINS}${one.sql}`,
    one.values,
  )
  if (!record) throw adminMissing()
  return record
}

export const adminDomain = async (
  db: DashboardSqlDatabase,
  id: string,
  now: number,
): Promise<AdminDomainBody> => {
  const record = await adminDomainRecordOf(db, id)
  const data = adminJson(record.data)
  const row = rowOf(record, data)
  const name = row.name.toLowerCase()
  const window = adminPresetWindow(TIME_RANGES.MONTH, now)
  const [owners, received, sending, sentEver, keys] = await Promise.all([
    adminRows<AdminOwnerRecord>(
      db,
      `${ADMIN_SQL.WORKSPACE_OWNERS}${ADMIN_SQL.MARK}${ADMIN_SQL.CLOSE}${ADMIN_SQL.WORKSPACE_OWNERS_ORDER}`,
      [record.workspaceId],
    ),
    adminRow<AdminDomainReceivedRecord>(db, ADMIN_SQL.DOMAIN_RECEIVED, [record.workspaceId, name]),
    adminRows<AdminSendingRecord>(db, ADMIN_SQL.DOMAIN_SENDING, [
      record.workspaceId,
      name,
      window.from,
      window.to,
    ]),
    adminTotal(db, ADMIN_SQL.DOMAIN_SENT_EVER, [record.workspaceId, name]),
    adminTotal(db, ADMIN_SQL.DOMAIN_KEYS, [record.workspaceId, id]),
  ])
  return {
    ...row,
    updatedAt: adminIso(adminNumber(record.updatedAt)),
    openTracking: adminField(data, 'openTracking') === true,
    clickTracking: adminField(data, 'clickTracking') === true,
    platformDomainId: adminTextOrNull(adminField(data, 'platformDomainId')),
    platformRouteId: adminTextOrNull(adminField(data, 'platformRouteId')),
    plan: adminTextOrNull(record.plan),
    owner: ownerOf(owners.filter((entry) => entry.workspaceId === record.workspaceId)),
    recordList: listOf(adminField(data, 'records')).map(recordOf),
    events: listOf(adminField(data, 'events'))
      .map(eventOf)
      .toSorted((left, right) => right.at.localeCompare(left.at))
      .slice(0, ADMIN_DOMAIN_EVENTS_MAX),
    received: {
      messages: adminNumber(received?.messages),
      mailboxes: adminNumber(received?.mailboxes),
      spam: adminNumber(received?.spam),
      lastAt: adminIsoOrNull(received?.lastAt),
    },
    keys,
    sentEver,
    sending: adminSendingOf(sending, window.days),
  }
}
