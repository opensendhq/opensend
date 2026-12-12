import { ADMIN_UNKNOWN } from '#api/constants/admin-contract'
import { ADMIN_SENDERS_MAX, ADMIN_SQL } from '#api/constants/admin-data'
import { dashboardPlanOffer } from '#api/constants/dashboard-plans'
import {
  adminIso,
  adminNumber,
  adminRows,
  adminText,
  adminTotal,
  adminWhere,
} from '#api/lib/admin/reads'
import { adminSendingOf } from '#api/lib/admin/sending'
import { adminVisitDays, adminVisitTotals } from '#api/lib/admin/visits'
import { adminWorkspaceNames } from '#api/lib/admin/workspaces'
import type {
  AdminCount,
  AdminOverviewBody,
  AdminSender,
} from '#api/types/interfaces/admin-contract'
import type {
  AdminClause,
  AdminCountRecord,
  AdminDayRecord,
  AdminSenderRecord,
  AdminSendingRecord,
  AdminWindow,
} from '#api/types/interfaces/admin-data'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'

const workspacesWithin = (from: number, to: number): AdminClause =>
  adminWhere([
    { sql: ADMIN_SQL.WORKSPACE_SCOPE, values: [] },
    { sql: ADMIN_SQL.WORKSPACE_SINCE, values: [from] },
    { sql: ADMIN_SQL.WORKSPACE_UNTIL, values: [to] },
  ])

const byDay = (records: AdminDayRecord[]): Map<string, number> => {
  const days = new Map<string, number>()
  for (const record of records) days.set(record.day, adminNumber(record.count))
  return days
}

const plansOf = (records: AdminCountRecord[]): AdminCount[] =>
  records.map((record) => ({
    id: adminText(record.id) || ADMIN_UNKNOWN,
    count: adminNumber(record.count),
  }))

const paidAmong = (plans: AdminCount[]): number =>
  plans.reduce(
    (sum, plan) => sum + ((dashboardPlanOffer(plan.id)?.priceCents ?? 0) > 0 ? plan.count : 0),
    0,
  )

const sendersOf = async (
  db: DashboardSqlDatabase,
  records: AdminSenderRecord[],
): Promise<AdminSender[]> => {
  const names = await adminWorkspaceNames(
    db,
    records.map((record) => record.id),
  )
  return records.map((record) => ({
    workspaceId: record.id,
    name: names.get(record.id) ?? null,
    sent: adminNumber(record.sent),
    bounced: adminNumber(record.bounced),
    complained: adminNumber(record.complained),
  }))
}

export const adminOverview = async (
  db: DashboardSqlDatabase,
  window: AdminWindow,
): Promise<AdminOverviewBody> => {
  const range = [window.from, window.to]
  const earlier = [window.earlier.from, window.earlier.to]
  const everyWorkspace = adminWhere([{ sql: ADMIN_SQL.WORKSPACE_SCOPE, values: [] }])
  const added = workspacesWithin(window.from, window.to)
  const addedBefore = workspacesWithin(window.earlier.from, window.earlier.to)
  const [
    peopleTotal,
    peopleAdded,
    peopleBefore,
    peopleDays,
    workspacesTotal,
    workspacesAdded,
    workspacesBefore,
    workspaceDays,
    plans,
    sending,
    sentBefore,
    senders,
    visits,
    visitsBefore,
    visitDays,
  ] = await Promise.all([
    adminTotal(db, ADMIN_SQL.PEOPLE_COUNT),
    adminTotal(db, ADMIN_SQL.PEOPLE_ADDED, range),
    adminTotal(db, ADMIN_SQL.PEOPLE_ADDED, earlier),
    adminRows<AdminDayRecord>(db, ADMIN_SQL.PEOPLE_DAYS, range),
    adminTotal(db, `${ADMIN_SQL.WORKSPACES_COUNT}${everyWorkspace.sql}`),
    adminTotal(db, `${ADMIN_SQL.WORKSPACES_COUNT}${added.sql}`, added.values),
    adminTotal(db, `${ADMIN_SQL.WORKSPACES_COUNT}${addedBefore.sql}`, addedBefore.values),
    adminRows<AdminDayRecord>(db, ADMIN_SQL.WORKSPACE_DAYS, range),
    adminRows<AdminCountRecord>(db, ADMIN_SQL.WORKSPACE_PLANS),
    adminRows<AdminSendingRecord>(db, ADMIN_SQL.SENDING_DAYS, range),
    adminTotal(db, ADMIN_SQL.SENDING_TOTAL, earlier),
    adminRows<AdminSenderRecord>(db, ADMIN_SQL.SENDERS, [...range, ADMIN_SENDERS_MAX]),
    adminVisitTotals(db, window.from, window.to),
    adminVisitTotals(db, window.earlier.from, window.earlier.to),
    adminVisitDays(db, window),
  ])
  const sent = adminSendingOf(sending, window.days)
  const people = byDay(peopleDays)
  const workspaces = byDay(workspaceDays)
  const mix = plansOf(plans)
  return {
    from: adminIso(window.from),
    to: adminIso(window.to),
    people: { total: peopleTotal, added: peopleAdded, addedBefore: peopleBefore },
    workspaces: {
      total: workspacesTotal,
      added: workspacesAdded,
      addedBefore: workspacesBefore,
    },
    paid: paidAmong(mix),
    emails: { ...sent.totals, sentBefore },
    visits: {
      visits: visits.visits,
      visitors: visits.visitors,
      people: visits.people,
      visitsBefore: visitsBefore.visits,
    },
    days: window.days.map((day, index) => ({
      day,
      people: people.get(day) ?? 0,
      workspaces: workspaces.get(day) ?? 0,
      sent: sent.days[index]?.sent ?? 0,
      visits: visitDays[index]?.visits ?? 0,
    })),
    plans: mix,
    senders: await sendersOf(db, senders),
  }
}
