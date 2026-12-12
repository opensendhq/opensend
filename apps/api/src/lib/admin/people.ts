import {
  ADMIN_CHANGE_KINDS,
  ADMIN_CHOICES,
  ADMIN_SIGN_IN_METHODS,
} from '#api/constants/admin-contract'
import {
  ADMIN_METHOD_PROVIDERS,
  ADMIN_PROVIDER_SEPARATOR,
  ADMIN_SQL,
  ADMIN_USER_MEMBERSHIPS_MAX,
  ADMIN_USER_SESSIONS_MAX,
} from '#api/constants/admin-data'
import { dashboardVisitClient } from '#api/constants/dashboard-visits'
import { valuesOf } from '#api/constants/sets'
import {
  adminIso,
  adminIsoOrNull,
  adminNumber,
  adminRow,
  adminRows,
  adminSpellings,
  adminText,
  adminTextOrNull,
  adminTotal,
  adminWhere,
} from '#api/lib/admin/reads'
import { adminChangesOf } from '#api/lib/admin/changes'
import { adminMissing } from '#api/lib/admin/refusal'
import type {
  AdminListBody,
  AdminUserBody,
  AdminUserMembership,
  AdminUserRow,
  AdminUserSession,
} from '#api/types/interfaces/admin-contract'
import type {
  AdminClause,
  AdminMembershipRecord,
  AdminSessionRecord,
  AdminUserRecord,
  AdminUsersInput,
} from '#api/types/interfaces/admin-data'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'
import type { AdminChoice, AdminSignInMethod } from '#api/types/types/admin-contract'

const methodsOf = (providers: string | null): AdminSignInMethod[] => {
  const held = (providers ?? '').split(ADMIN_PROVIDER_SEPARATOR)
  const linked = valuesOf(ADMIN_SIGN_IN_METHODS).filter((method) => {
    const provider = ADMIN_METHOD_PROVIDERS[method]
    return provider !== undefined && held.includes(provider)
  })
  return linked.length ? linked : [ADMIN_SIGN_IN_METHODS.CODE]
}

const userRowOf = (record: AdminUserRecord): AdminUserRow => ({
  id: record.id,
  name: adminText(record.name),
  email: adminText(record.email),
  verified: Boolean(record.verified),
  twoFactor: Boolean(record.twoFactor),
  admin: Boolean(record.admin),
  methods: methodsOf(record.providers),
  workspaces: adminNumber(record.workspaces),
  createdAt: adminIso(adminNumber(record.createdAt)),
  lastSeenAt: adminIsoOrNull(record.lastSeenAt),
})

const flagOf = (choice: AdminChoice): number => (choice === ADMIN_CHOICES.YES ? 1 : 0)

const methodClause = (method: AdminSignInMethod): AdminClause =>
  method === ADMIN_SIGN_IN_METHODS.CODE
    ? { sql: ADMIN_SQL.USER_NO_METHOD, values: [] }
    : { sql: ADMIN_SQL.USER_METHOD, values: [ADMIN_METHOD_PROVIDERS[method] ?? method] }

const clausesOf = (input: AdminUsersInput): AdminClause[] => {
  const clauses: AdminClause[] = []
  if (input.search) {
    const [lowered, typed, raised, titled] = adminSpellings(input.search)
    clauses.push({
      sql: ADMIN_SQL.USER_SEARCH,
      values: [lowered, lowered, typed, raised, titled, typed],
    })
  }
  if (input.verified) {
    clauses.push({ sql: ADMIN_SQL.USER_VERIFIED, values: [flagOf(input.verified)] })
  }
  if (input.twoFactor) {
    clauses.push({ sql: ADMIN_SQL.USER_TWO_FACTOR, values: [flagOf(input.twoFactor)] })
  }
  if (input.method) clauses.push(methodClause(input.method))
  if (input.window) {
    clauses.push({ sql: ADMIN_SQL.USER_SINCE, values: [input.window.from] })
    clauses.push({ sql: ADMIN_SQL.USER_UNTIL, values: [input.window.to] })
  }
  return clauses
}

export const adminUsers = async (
  db: DashboardSqlDatabase,
  input: AdminUsersInput,
): Promise<AdminListBody<AdminUserRow>> => {
  const where = adminWhere(clausesOf(input))
  const [records, total] = await Promise.all([
    adminRows<AdminUserRecord>(db, `${ADMIN_SQL.USERS}${where.sql}${ADMIN_SQL.USERS_ORDER}`, [
      ...where.values,
      input.limit,
      input.offset,
    ]),
    adminTotal(db, `${ADMIN_SQL.USERS_COUNT}${where.sql}`, where.values),
  ])
  return { data: records.map(userRowOf), total, limit: input.limit, offset: input.offset }
}

const sessionOf = (record: AdminSessionRecord, now: number): AdminUserSession => ({
  id: record.id,
  createdAt: adminIso(adminNumber(record.createdAt)),
  lastUsedAt: adminIso(adminNumber(record.updatedAt)),
  expiresAt: adminIso(adminNumber(record.expiresAt)),
  live: adminNumber(record.expiresAt) > now,
  address: record.address || null,
  ...dashboardVisitClient(record.agent ?? ''),
})

const membershipOf = (record: AdminMembershipRecord): AdminUserMembership => ({
  workspaceId: record.workspaceId,
  workspaceName: adminTextOrNull(record.workspaceName),
  plan: adminTextOrNull(record.plan),
  role: adminText(record.role),
  status: adminText(record.status),
  joinedAt: adminIso(adminNumber(record.joinedAt)),
  lastActiveAt: adminIsoOrNull(record.lastActiveAt),
})

export const adminUser = async (
  db: DashboardSqlDatabase,
  id: string,
  now: number,
): Promise<AdminUserBody> => {
  const one = adminWhere([{ sql: ADMIN_SQL.USER_ID, values: [id] }])
  const record = await adminRow<AdminUserRecord>(db, `${ADMIN_SQL.USERS}${one.sql}`, one.values)
  if (!record) throw adminMissing()
  const [sessions, memberships, visits, changes] = await Promise.all([
    adminRows<AdminSessionRecord>(db, ADMIN_SQL.USER_SESSIONS, [id, ADMIN_USER_SESSIONS_MAX]),
    adminRows<AdminMembershipRecord>(db, ADMIN_SQL.USER_MEMBERSHIPS, [
      id,
      ADMIN_USER_MEMBERSHIPS_MAX,
    ]),
    adminTotal(db, ADMIN_SQL.USER_VISIT_COUNT, [id]),
    adminChangesOf(db, ADMIN_CHANGE_KINDS.USER, id),
  ])
  return {
    ...userRowOf(record),
    updatedAt: adminIso(adminNumber(record.updatedAt)),
    visits,
    memberships: memberships.map(membershipOf),
    sessions: sessions.map((session) => sessionOf(session, now)),
    changes,
  }
}
