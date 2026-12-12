import { ADMIN_UNKNOWN } from '#api/constants/admin-contract'
import {
  ADMIN_ACTIVITY_AROUND_MAX,
  ADMIN_ACTIVITY_AROUND_MS,
  ADMIN_SQL,
} from '#api/constants/admin-data'
import { DASHBOARD_GLOBAL_SCOPE } from '#api/constants/dashboard'
import {
  DASHBOARD_ACTIVITY_DEEPER,
  DASHBOARD_ACTIVITY_DEPTH_MAX,
  DASHBOARD_ACTIVITY_HIDDEN,
  dashboardActivityHides,
} from '#api/constants/dashboard-activity'
import {
  adminBooleanOrNull,
  adminField,
  adminIso,
  adminIsoOrNull,
  adminJson,
  adminMarks,
  adminNumber,
  adminNumberOrNull,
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
  AdminActivityBody,
  AdminActivityRow,
  AdminActivityTarget,
  AdminListBody,
} from '#api/types/interfaces/admin-contract'
import type {
  AdminActivityRecord,
  AdminClause,
  AdminNameRecord,
  AdminUserActivityInput,
} from '#api/types/interfaces/admin-data'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'

const textIn = (data: unknown, name: string): string | null => adminTextOrNull(adminField(data, name))

const workspaceOf = (record: AdminActivityRecord): string | null =>
  textIn(adminJson(record.data), 'activeWorkspaceId')

const workspaceNamesOf = async (
  db: DashboardSqlDatabase,
  records: AdminActivityRecord[],
): Promise<Map<string, string>> => {
  const ids = [...new Set(records.flatMap((record) => workspaceOf(record) ?? []))]
  if (!ids.length) return new Map()
  const rows = await adminRows<AdminNameRecord>(
    db,
    `${ADMIN_SQL.WORKSPACE_NAMES}${adminMarks(ids.length)}${ADMIN_SQL.CLOSE}`,
    ids,
  )
  return new Map(rows.map((row) => [row.id, adminText(row.name)]))
}

const activityRowOf = (
  record: AdminActivityRecord,
  names: Map<string, string>,
): AdminActivityRow => {
  const data = adminJson(record.data)
  const workspaceId = textIn(data, 'activeWorkspaceId')
  return {
    id: record.id,
    at: adminIso(adminNumber(record.createdAt)),
    kind: textIn(data, 'kind') ?? ADMIN_UNKNOWN,
    name: textIn(data, 'name') ?? '',
    path: textIn(data, 'path'),
    query: textIn(data, 'query'),
    surface: textIn(data, 'surface'),
    via: textIn(data, 'via'),
    outcome: textIn(data, 'outcome'),
    subjectId: textIn(data, 'subjectId'),
    workspaceId,
    workspaceName: workspaceId ? (names.get(workspaceId) ?? null) : null,
    ip: textIn(data, 'ip'),
    countryCode: textIn(data, 'countryCode'),
    city: textIn(data, 'city'),
    browser: textIn(data, 'browser') ?? ADMIN_UNKNOWN,
    system: textIn(data, 'system') ?? ADMIN_UNKNOWN,
    device: textIn(data, 'device') ?? ADMIN_UNKNOWN,
  }
}

const targetOf = (node: unknown): AdminActivityTarget | null => {
  if (typeof node !== 'object' || node === null || Array.isArray(node)) return null
  const fields = adminField(node, 'fields')
  return {
    tag: textIn(node, 'tag'),
    role: textIn(node, 'role'),
    label: textIn(node, 'label'),
    href: textIn(node, 'href'),
    name: textIn(node, 'name'),
    elementId: textIn(node, 'elementId'),
    type: textIn(node, 'type'),
    checked: adminBooleanOrNull(adminField(node, 'checked')),
    fields: Array.isArray(fields)
      ? fields.flatMap((field: unknown) => (typeof field === 'string' && field ? [field] : []))
      : [],
  }
}

const hiddenIn = (value: unknown, depth: number): unknown => {
  if (Array.isArray(value)) return value.map((entry: unknown) => hiddenIn(entry, depth + 1))
  if (typeof value !== 'object' || value === null) return value
  if (depth > DASHBOARD_ACTIVITY_DEPTH_MAX) return DASHBOARD_ACTIVITY_DEEPER
  const kept: Record<string, unknown> = {}
  for (const [name, entry] of Object.entries(value)) {
    kept[name] = dashboardActivityHides(name) ? DASHBOARD_ACTIVITY_HIDDEN : hiddenIn(entry, depth + 1)
  }
  return kept
}

const detailsOf = (details: unknown): unknown => {
  if (details === undefined) return null
  if (typeof details !== 'object' || details === null || Array.isArray(details)) return details
  const input = adminField(details, 'input')
  return input === undefined ? details : { ...details, input: hiddenIn(input, 0) }
}

const searchClause = (search: string): AdminClause => {
  const [lowered = '', typed = ''] = adminSpellings(search)
  return {
    sql: ADMIN_SQL.ACTIVITY_SEARCH,
    values: [lowered, lowered, lowered, lowered, typed, typed, search, search],
  }
}

const clausesOf = (input: AdminUserActivityInput): AdminClause[] => {
  const clauses: AdminClause[] = [{ sql: ADMIN_SQL.ACTIVITY_USER, values: [input.userId] }]
  if (input.window) {
    clauses.push({ sql: ADMIN_SQL.ACTIVITY_SINCE, values: [input.window.from] })
    clauses.push({ sql: ADMIN_SQL.ACTIVITY_UNTIL, values: [input.window.to] })
  }
  if (input.kind) clauses.push({ sql: ADMIN_SQL.ACTIVITY_KIND, values: [input.kind] })
  if (input.search) clauses.push(searchClause(input.search))
  return clauses
}

export const adminUserActivity = async (
  db: DashboardSqlDatabase,
  input: AdminUserActivityInput,
): Promise<AdminListBody<AdminActivityRow>> => {
  const where = adminWhere(clausesOf(input))
  const [records, total] = await Promise.all([
    adminRows<AdminActivityRecord>(
      db,
      `${ADMIN_SQL.ACTIVITY}${where.sql}${ADMIN_SQL.ACTIVITY_ORDER}`,
      [...where.values, input.limit, input.offset],
    ),
    adminTotal(db, `${ADMIN_SQL.ACTIVITY_COUNT}${where.sql}`, where.values),
  ])
  const names = await workspaceNamesOf(db, records)
  return {
    data: records.map((record) => activityRowOf(record, names)),
    total,
    limit: input.limit,
    offset: input.offset,
  }
}

const aroundOf = async (
  db: DashboardSqlDatabase,
  userId: string,
  id: string,
  at: number,
): Promise<AdminActivityRecord[]> => {
  if (!userId) return []
  const [before, after] = await Promise.all([
    adminRows<AdminActivityRecord>(db, ADMIN_SQL.ACTIVITY_BEFORE, [
      userId,
      at - ADMIN_ACTIVITY_AROUND_MS,
      at,
      id,
      ADMIN_ACTIVITY_AROUND_MAX,
    ]),
    adminRows<AdminActivityRecord>(db, ADMIN_SQL.ACTIVITY_AFTER, [
      userId,
      at,
      at + ADMIN_ACTIVITY_AROUND_MS,
      id,
      ADMIN_ACTIVITY_AROUND_MAX,
    ]),
  ])
  const seen = new Set<string>()
  return [...before.reverse(), ...after].filter((record) => {
    if (seen.has(record.id)) return false
    seen.add(record.id)
    return true
  })
}

export const adminActivityEvent = async (
  db: DashboardSqlDatabase,
  id: string,
): Promise<AdminActivityBody> => {
  const record = await adminRow<AdminActivityRecord>(db, ADMIN_SQL.ACTIVITY_ONE, [
    DASHBOARD_GLOBAL_SCOPE,
    id,
  ])
  if (!record) throw adminMissing()
  const data = adminJson(record.data)
  const userId = textIn(data, 'userId') ?? ''
  const around = await aroundOf(db, userId, record.id, adminNumber(record.createdAt))
  const names = await workspaceNamesOf(db, [record, ...around])
  const details = adminField(data, 'details')
  return {
    ...activityRowOf(record, names),
    userId,
    userName: adminTextOrNull(record.name),
    userEmail: adminTextOrNull(record.email),
    title: textIn(data, 'title'),
    target: targetOf(adminField(data, 'target')),
    details: detailsOf(details),
    visitId: textIn(data, 'visitId'),
    viewId: textIn(data, 'viewId'),
    tabId: textIn(data, 'tabId'),
    sequence: adminNumberOrNull(adminField(data, 'sequence')),
    clientAt: adminIsoOrNull(adminField(data, 'clientAt')),
    regionName: textIn(data, 'regionName'),
    timezone: textIn(data, 'timezone'),
    asnName: textIn(data, 'asnName'),
    userAgent: textIn(data, 'userAgent') ?? '',
    around: around.map((entry) => activityRowOf(entry, names)),
  }
}
