import { ADMIN_SYSTEM_MAIL_HAPPENINGS, ADMIN_UNKNOWN } from '#api/constants/admin-contract'
import {
  ADMIN_SHARES_MAX,
  ADMIN_SQL,
  ADMIN_SYSTEM_MAIL_CLICKS_MAX,
} from '#api/constants/admin-data'
import { DASHBOARD_NOTICE_OUTCOMES } from '#api/constants/dashboard-notices'
import {
  adminIso,
  adminIsoOrNull,
  adminNumber,
  adminRow,
  adminRows,
  adminText,
  adminTextOrNull,
  adminWhere,
} from '#api/lib/admin/reads'
import { adminSystemMailEventClauses } from '#api/lib/admin/system-mail-feed'
import type {
  AdminCount,
  AdminSystemMailClick,
  AdminSystemMailLetter,
  AdminSystemMailTotals,
  AdminSystemMailsSummary,
} from '#api/types/interfaces/admin-contract'
import type {
  AdminClause,
  AdminCountRecord,
  AdminSystemMailClickRecord,
  AdminSystemMailGroupRecord,
  AdminSystemMailTotalsRecord,
  AdminWindow,
} from '#api/types/interfaces/admin-data'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'

export const adminSystemMailTotals = (
  records: AdminSystemMailTotalsRecord[],
): AdminSystemMailTotals => {
  const sum = (field: keyof AdminSystemMailTotals): number =>
    records.reduce((total, record) => total + adminNumber(record[field]), 0)
  return {
    emails: sum('emails'),
    delivered: sum('delivered'),
    opened: sum('opened'),
    clicked: sum('clicked'),
    delayed: sum('delayed'),
    bounced: sum('bounced'),
    complained: sum('complained'),
    suppressed: sum('suppressed'),
    failed: sum('failed'),
    problem: sum('problem'),
  }
}

export const adminSystemMailLetterTotals = (
  letter: string,
  records: AdminSystemMailTotalsRecord[],
): AdminSystemMailLetter => ({
  letter,
  ...adminSystemMailTotals(records),
  lastAt: adminIsoOrNull(Math.max(...records.map(({ lastAt }) => adminNumber(lastAt))) || null),
})

export const adminSystemMailsWithin = (
  { from, to }: Pick<AdminWindow, 'from' | 'to'>,
  letter = '',
): AdminClause =>
  adminWhere([
    { sql: ADMIN_SQL.SYSTEM_MAIL_SCOPE, values: [] },
    { sql: ADMIN_SQL.SYSTEM_MAIL_SINCE, values: [from] },
    { sql: ADMIN_SQL.SYSTEM_MAIL_UNTIL, values: [to] },
    ...(letter ? [{ sql: ADMIN_SQL.SYSTEM_MAIL_LETTER, values: [letter] }] : []),
  ])

const groupsOf = (
  db: DashboardSqlDatabase,
  window: AdminWindow,
): Promise<AdminSystemMailGroupRecord[]> => {
  const where = adminSystemMailsWithin(window)
  return adminRows<AdminSystemMailGroupRecord>(
    db,
    `${ADMIN_SQL.SYSTEM_MAIL_GROUPS}${where.sql}${ADMIN_SQL.SYSTEM_MAIL_GROUPS_BY}`,
    where.values,
  )
}

const beforeOf = async (
  db: DashboardSqlDatabase,
  { earlier }: AdminWindow,
): Promise<AdminSystemMailTotals> => {
  const where = adminSystemMailsWithin(earlier)
  const record = await adminRow<AdminSystemMailTotalsRecord>(
    db,
    `${ADMIN_SQL.SYSTEM_MAIL_TOTALS}${where.sql}`,
    where.values,
  )
  return adminSystemMailTotals(record ? [record] : [])
}

const clickOf = (record: AdminSystemMailClickRecord): AdminSystemMailClick => ({
  letter: adminText(record.letter),
  url: adminText(record.url),
  label: adminTextOrNull(record.label),
  clicks: adminNumber(record.clicks),
  lastAt: adminIso(adminNumber(record.lastAt)),
})

const clicksOf = async (
  db: DashboardSqlDatabase,
  window: AdminWindow,
): Promise<AdminSystemMailClick[]> => {
  const where = adminWhere([
    ...adminSystemMailEventClauses({ happened: ADMIN_SYSTEM_MAIL_HAPPENINGS.CLICKED, window }),
    { sql: ADMIN_SQL.SYSTEM_MAIL_CLICKS_LINKED, values: [] },
  ])
  const records = await adminRows<AdminSystemMailClickRecord>(
    db,
    `${ADMIN_SQL.SYSTEM_MAIL_CLICKS}${where.sql}${ADMIN_SQL.SYSTEM_MAIL_CLICKS_BY}`,
    [...where.values, ADMIN_SYSTEM_MAIL_CLICKS_MAX],
  )
  return records.map(clickOf)
}

const readersOf = async (
  db: DashboardSqlDatabase,
  window: AdminWindow,
): Promise<AdminCount[]> => {
  const where = adminWhere(
    adminSystemMailEventClauses({ happened: ADMIN_SYSTEM_MAIL_HAPPENINGS.OPENED, window }),
  )
  const records = await adminRows<AdminCountRecord>(
    db,
    `${ADMIN_SQL.SYSTEM_MAIL_READERS}${where.sql}${ADMIN_SQL.SYSTEM_MAIL_READERS_BY}`,
    [...where.values, ADMIN_SHARES_MAX],
  )
  return records.map(({ id, count }) => ({
    id: adminTextOrNull(id) ?? ADMIN_UNKNOWN,
    count: adminNumber(count),
  }))
}

const outcomesOf = (db: DashboardSqlDatabase): Promise<AdminCountRecord[]> => {
  const where = adminWhere([{ sql: ADMIN_SQL.SYSTEM_MAIL_WAITING_SCOPE, values: [] }])
  return adminRows<AdminCountRecord>(
    db,
    `${ADMIN_SQL.SYSTEM_MAIL_OUTCOMES}${where.sql}${ADMIN_SQL.SYSTEM_MAIL_OUTCOMES_BY}`,
  )
}

export const adminSystemMailsSummary = async (
  db: DashboardSqlDatabase,
  window: AdminWindow,
): Promise<AdminSystemMailsSummary> => {
  const [groups, before, clicks, readers, outcomes] = await Promise.all([
    groupsOf(db, window),
    beforeOf(db, window),
    clicksOf(db, window),
    readersOf(db, window),
    outcomesOf(db),
  ])
  const byDay = Map.groupBy(groups, ({ day }) => adminText(day))
  const byLetter = Map.groupBy(groups, ({ letter }) => adminText(letter))
  const heldAs = (outcome: string): number =>
    adminNumber(outcomes.find(({ id }) => id === outcome)?.count)
  return {
    from: adminIso(window.from),
    to: adminIso(window.to),
    totals: adminSystemMailTotals(groups),
    before,
    days: window.days.map((day) => ({ day, ...adminSystemMailTotals(byDay.get(day) ?? []) })),
    letters: [...byLetter]
      .map(([letter, records]) => adminSystemMailLetterTotals(letter, records))
      .toSorted((left, right) => right.emails - left.emails),
    clicks,
    readers,
    waiting: heldAs(DASHBOARD_NOTICE_OUTCOMES.WAITING),
    givenUp: heldAs(DASHBOARD_NOTICE_OUTCOMES.GIVEN_UP),
  }
}
