import { ADMIN_CHANGE_KINDS, ADMIN_UNKNOWN } from '#api/constants/admin-contract'
import {
  ADMIN_COUNTED,
  ADMIN_SENT_USAGE_IDS,
  ADMIN_SQL,
  ADMIN_USAGE_IDS,
  ADMIN_WORKSPACE_DOMAINS_MAX,
  ADMIN_WORKSPACE_MEMBERS_MAX,
} from '#api/constants/admin-data'
import { DASHBOARD_LIMIT_IDS } from '#api/constants/dashboard'
import { DASHBOARD_MONTHLY_USAGE, dashboardPlanOffer } from '#api/constants/dashboard-plans'
import { DASHBOARD_MEMBER_ROLES } from '#api/constants/dashboard-sets'
import { TIME_RANGES } from '#api/constants/ranges'
import {
  adminField,
  adminIso,
  adminIsoOrNull,
  adminJson,
  adminMarks,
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
import { adminSendingOf } from '#api/lib/admin/sending'
import { adminPresetWindow } from '#api/lib/admin/window'
import type {
  AdminCount,
  AdminListBody,
  AdminPlanNext,
  AdminWorkspaceBody,
  AdminWorkspaceDomain,
  AdminWorkspaceMember,
  AdminWorkspaceOwner,
  AdminWorkspacePlan,
  AdminWorkspaceRow,
  AdminWorkspaceUsage,
} from '#api/types/interfaces/admin-contract'
import type {
  AdminClause,
  AdminCountRecord,
  AdminDomainRecord,
  AdminMemberRecord,
  AdminNameRecord,
  AdminOwnerRecord,
  AdminOwnerTwoFactorRecord,
  AdminSendingRecord,
  AdminWorkspaceRecord,
  AdminWorkspacesInput,
} from '#api/types/interfaces/admin-data'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'

const planNextOf = (node: unknown): AdminPlanNext | null => {
  const id = adminText(adminField(node, 'planId'))
  if (!id) return null
  return {
    name: dashboardPlanOffer(id)?.name ?? id,
    startsAt: adminIsoOrNull(adminField(node, 'startsAt')),
  }
}

const planOf = (node: unknown): AdminWorkspacePlan => {
  const id = adminText(adminField(node, 'id')) || ADMIN_UNKNOWN
  return {
    id,
    name: dashboardPlanOffer(id)?.name ?? (adminText(adminField(node, 'name')) || id),
    interval: adminText(adminField(node, 'interval')) || null,
    renewsAt: adminIsoOrNull(adminField(node, 'renewsAt')),
    paidUntil: adminIsoOrNull(adminField(node, 'paidUntil')),
    cancelsAt: adminIsoOrNull(adminField(node, 'cancelsAt')),
    next: planNextOf(adminField(node, 'next')),
    held: Boolean(adminField(node, 'held')),
    owes: adminField(node, 'owes') === true,
  }
}

const monthIsOver = (data: unknown, now: number): boolean => {
  const renewsAt = adminField(adminField(data, 'plan'), 'renewsAt')
  return !(typeof renewsAt === 'number' && now < renewsAt)
}

export const adminUsedOf = (data: unknown, id: string, now: number): number =>
  DASHBOARD_MONTHLY_USAGE.includes(id) && monthIsOver(data, now)
    ? 0
    : Math.max(0, adminNumber(adminField(adminField(data, 'usage'), id)))

const rowOf = (
  record: AdminWorkspaceRecord,
  data: unknown,
  owner: AdminWorkspaceOwner | null,
  now: number,
): AdminWorkspaceRow => ({
  id: record.id,
  name: adminText(adminField(data, 'name')),
  slug: adminText(adminField(data, 'slug')),
  plan: planOf(adminField(data, 'plan')),
  owner,
  members: adminNumber(record.members),
  domains: adminNumber(record.domains),
  sent: ADMIN_SENT_USAGE_IDS.reduce((sum, id) => sum + adminUsedOf(data, id, now), 0),
  createdAt: adminIso(adminNumber(record.createdAt)),
})

export const adminWorkspaceOwners = async (
  db: DashboardSqlDatabase,
  ids: string[],
): Promise<Map<string, AdminWorkspaceOwner>> => {
  const owners = new Map<string, AdminWorkspaceOwner>()
  if (!ids.length) return owners
  const records = await adminRows<AdminOwnerRecord>(
    db,
    `${ADMIN_SQL.WORKSPACE_OWNERS}${adminMarks(ids.length)}${ADMIN_SQL.CLOSE}${ADMIN_SQL.WORKSPACE_OWNERS_ORDER}`,
    ids,
  )
  for (const record of records) {
    if (owners.has(record.workspaceId)) continue
    owners.set(record.workspaceId, {
      userId: adminTextOrNull(record.userId),
      name: adminText(record.name),
      email: adminText(record.email),
    })
  }
  return owners
}

export const adminWorkspaceNames = async (
  db: DashboardSqlDatabase,
  ids: string[],
): Promise<Map<string, string>> => {
  const names = new Map<string, string>()
  if (!ids.length) return names
  const records = await adminRows<AdminNameRecord>(
    db,
    `${ADMIN_SQL.WORKSPACE_NAMES}${adminMarks(ids.length)}${ADMIN_SQL.CLOSE}`,
    ids,
  )
  for (const record of records) names.set(record.id, adminText(record.name))
  return names
}

const clausesOf = (input: AdminWorkspacesInput): AdminClause[] => {
  const clauses: AdminClause[] = [{ sql: ADMIN_SQL.WORKSPACE_SCOPE, values: [] }]
  if (input.search) {
    const [lowered, typed, raised, titled] = adminSpellings(input.search)
    clauses.push({
      sql: ADMIN_SQL.WORKSPACE_SEARCH,
      values: [lowered, typed, raised, titled, lowered, lowered, typed],
    })
  }
  if (input.plan === ADMIN_UNKNOWN) {
    clauses.push({ sql: ADMIN_SQL.WORKSPACE_NO_PLAN, values: [] })
  } else if (input.plan) {
    clauses.push({ sql: ADMIN_SQL.WORKSPACE_PLAN, values: [input.plan] })
  }
  if (input.window) {
    clauses.push({ sql: ADMIN_SQL.WORKSPACE_SINCE, values: [input.window.from] })
    clauses.push({ sql: ADMIN_SQL.WORKSPACE_UNTIL, values: [input.window.to] })
  }
  return clauses
}

export const adminWorkspaces = async (
  db: DashboardSqlDatabase,
  input: AdminWorkspacesInput,
  now: number,
): Promise<AdminListBody<AdminWorkspaceRow>> => {
  const where = adminWhere(clausesOf(input))
  const [records, total] = await Promise.all([
    adminRows<AdminWorkspaceRecord>(
      db,
      `${ADMIN_SQL.WORKSPACES}${where.sql}${ADMIN_SQL.WORKSPACES_ORDER}`,
      [...where.values, input.limit, input.offset],
    ),
    adminTotal(db, `${ADMIN_SQL.WORKSPACES_COUNT}${where.sql}`, where.values),
  ])
  const owners = await adminWorkspaceOwners(
    db,
    records.map((record) => record.id),
  )
  return {
    data: records.map((record) =>
      rowOf(record, adminJson(record.data), owners.get(record.id) ?? null, now),
    ),
    total,
    limit: input.limit,
    offset: input.offset,
  }
}

const memberOf = (record: AdminMemberRecord): AdminWorkspaceMember => {
  const data = adminJson(record.data)
  const userId = adminText(adminField(data, 'userId'))
  return {
    id: record.id,
    userId: userId || null,
    name: adminText(adminField(data, 'name')),
    email: adminText(adminField(data, 'email')),
    role: adminText(adminField(data, 'role')),
    status: adminText(adminField(data, 'status')),
    twoFactor: adminField(data, 'twoFactor') === true,
    joinedAt: adminIso(adminNumber(record.createdAt)),
    lastActiveAt: adminIsoOrNull(adminField(data, 'lastActiveAt')),
  }
}

const domainOf = (record: AdminDomainRecord): AdminWorkspaceDomain => ({
  id: record.id,
  name: adminText(record.name),
  status: adminText(record.status),
  region: adminText(record.region),
  createdAt: adminIso(adminNumber(record.createdAt)),
})

const ownerAmong = (members: AdminWorkspaceMember[]): AdminWorkspaceOwner | null => {
  const owner = members.find((member) => member.role === DASHBOARD_MEMBER_ROLES.OWNER)
  return owner ? { userId: owner.userId, name: owner.name, email: owner.email } : null
}

const usageOf = (data: unknown, row: AdminWorkspaceRow, now: number): AdminWorkspaceUsage[] => {
  const plan = adminField(data, 'plan')
  const limits: unknown = dashboardPlanOffer(row.plan.id)?.limits ?? adminField(plan, 'limits')
  const counted: Record<string, number> = {
    [DASHBOARD_LIMIT_IDS.DOMAINS]: row.domains,
    [DASHBOARD_LIMIT_IDS.MEMBERS]: row.members,
  }
  return ADMIN_USAGE_IDS.map((id) => {
    const limit = adminField(limits, id)
    return {
      id,
      used: counted[id] ?? adminUsedOf(data, id, now),
      limit: typeof limit === 'number' && Number.isFinite(limit) ? limit : null,
    }
  })
}

const countsOf = (records: AdminCountRecord[]): AdminCount[] =>
  ADMIN_COUNTED.map((id) => ({
    id,
    count: adminNumber(records.find((record) => record.id === id)?.count),
  }))

export const adminWorkspace = async (
  db: DashboardSqlDatabase,
  id: string,
  now: number,
): Promise<AdminWorkspaceBody> => {
  const one = adminWhere([{ sql: ADMIN_SQL.WORKSPACE_ID, values: [id, id] }])
  const record = await adminRow<AdminWorkspaceRecord>(
    db,
    `${ADMIN_SQL.WORKSPACES}${one.sql}`,
    one.values,
  )
  if (!record) throw adminMissing()
  const window = adminPresetWindow(TIME_RANGES.MONTH, now)
  const [members, domains, counts, sending, sentEver, owner, changes] = await Promise.all([
    adminRows<AdminMemberRecord>(db, ADMIN_SQL.WORKSPACE_MEMBERS, [
      id,
      ADMIN_WORKSPACE_MEMBERS_MAX,
    ]),
    adminRows<AdminDomainRecord>(db, ADMIN_SQL.WORKSPACE_DOMAINS, [
      id,
      ADMIN_WORKSPACE_DOMAINS_MAX,
    ]),
    adminRows<AdminCountRecord>(db, ADMIN_SQL.WORKSPACE_COUNTS, [id]),
    adminRows<AdminSendingRecord>(db, ADMIN_SQL.WORKSPACE_SENDING, [id, window.from, window.to]),
    adminTotal(db, ADMIN_SQL.WORKSPACE_SENT_EVER, [id]),
    adminRow<AdminOwnerTwoFactorRecord>(db, ADMIN_SQL.OWNER_TWO_FACTOR, [id]),
    adminChangesOf(db, ADMIN_CHANGE_KINDS.WORKSPACE, id),
  ])
  const data = adminJson(record.data)
  const memberList = members.map(memberOf)
  const row = rowOf(record, data, ownerAmong(memberList), now)
  return {
    ...row,
    updatedAt: adminIso(adminNumber(record.updatedAt)),
    billingEmail: adminText(adminField(data, 'billingEmail')),
    replyTo: adminText(adminField(data, 'replyTo')),
    requireTwoFactor: adminField(data, 'requireTwoFactor') === true,
    usage: usageOf(data, row, now),
    memberList,
    domainList: domains.map(domainOf),
    counts: countsOf(counts),
    sentEver,
    sending: adminSendingOf(sending, window.days),
    ownerTwoFactor: adminNumber(owner?.twoFactor) === 1,
    changes,
  }
}
