import { ADMIN_SYSTEM_MAIL_STATUSES } from '#api/constants/admin-contract'
import {
  ADMIN_SQL,
  ADMIN_SYSTEM_MAIL_EVENTS_MAX,
  ADMIN_SYSTEM_MAIL_HAPPENED_SQL,
} from '#api/constants/admin-data'
import { DASHBOARD_PLATFORM_EVENTS } from '#api/constants/dashboard-platform'
import { DASHBOARD_SYSTEM_MAIL_OUTCOMES } from '#api/constants/dashboard-sets'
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
  AdminSystemMailBody,
  AdminSystemMailCounts,
  AdminSystemMailEvent,
  AdminSystemMailLink,
  AdminSystemMailRow,
  AdminSystemMailWorkspace,
} from '#api/types/interfaces/admin-contract'
import type {
  AdminClause,
  AdminSystemMailDetailRecord,
  AdminSystemMailEventRecord,
  AdminSystemMailRecord,
  AdminSystemMailsInput,
} from '#api/types/interfaces/admin-data'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'
import type { AdminSystemMailStatus } from '#api/types/types/admin-contract'

const countsOf = (node: unknown): AdminSystemMailCounts => ({
  sent: adminNumber(adminField(node, 'sent')),
  delivered: adminNumber(adminField(node, 'delivered')),
  delayed: adminNumber(adminField(node, 'delayed')),
  bounced: adminNumber(adminField(node, 'bounced')),
  complained: adminNumber(adminField(node, 'complained')),
  failed: adminNumber(adminField(node, 'failed')),
  suppressed: adminNumber(adminField(node, 'suppressed')),
  opens: adminNumber(adminField(node, 'opens')),
  clicks: adminNumber(adminField(node, 'clicks')),
})

const statusOf = (outcome: string, counts: AdminSystemMailCounts): AdminSystemMailStatus => {
  if (counts.complained > 0) return ADMIN_SYSTEM_MAIL_STATUSES.COMPLAINED
  if (counts.bounced > 0) return ADMIN_SYSTEM_MAIL_STATUSES.BOUNCED
  if (counts.failed > 0) return ADMIN_SYSTEM_MAIL_STATUSES.FAILED
  if (counts.suppressed > 0) return ADMIN_SYSTEM_MAIL_STATUSES.SUPPRESSED
  if (counts.clicks > 0) return ADMIN_SYSTEM_MAIL_STATUSES.CLICKED
  if (counts.opens > 0) return ADMIN_SYSTEM_MAIL_STATUSES.OPENED
  if (counts.delivered > 0) return ADMIN_SYSTEM_MAIL_STATUSES.DELIVERED
  if (counts.delayed > 0) return ADMIN_SYSTEM_MAIL_STATUSES.DELAYED
  if (counts.sent > 0 || outcome === DASHBOARD_SYSTEM_MAIL_OUTCOMES.SENT) {
    return ADMIN_SYSTEM_MAIL_STATUSES.SENT
  }
  return outcome === DASHBOARD_SYSTEM_MAIL_OUTCOMES.REFUSED
    ? ADMIN_SYSTEM_MAIL_STATUSES.REFUSED
    : ADMIN_SYSTEM_MAIL_STATUSES.SENDING
}

const workspaceOf = (id: unknown, name: unknown): AdminSystemMailWorkspace | null => {
  const held = adminTextOrNull(id)
  return held ? { id: held, name: adminTextOrNull(name) } : null
}

const rowOf = (record: AdminSystemMailRecord): AdminSystemMailRow => {
  const counts = countsOf(record)
  return {
    id: record.id,
    createdAt: adminIso(adminNumber(record.createdAt)),
    letter: adminText(record.letter),
    workspace: workspaceOf(record.workspaceId, record.workspaceName),
    to: adminText(record.recipient),
    subject: adminText(record.subject),
    status: statusOf(adminText(record.outcome), counts),
    opens: counts.opens,
    clicks: counts.clicks,
    lastEventAt: adminIsoOrNull(record.lastEventAt),
  }
}

const clausesOf = (input: AdminSystemMailsInput): AdminClause[] => {
  const clauses: AdminClause[] = [{ sql: ADMIN_SQL.SYSTEM_MAIL_SCOPE, values: [] }]
  if (input.search) {
    const [lowered, typed, raised, titled] = adminSpellings(input.search.trim())
    clauses.push({
      sql: ADMIN_SQL.SYSTEM_MAIL_SEARCH,
      values: [typed, typed, lowered, lowered, typed, raised, titled],
    })
  }
  if (input.letter) clauses.push({ sql: ADMIN_SQL.SYSTEM_MAIL_LETTER, values: [input.letter] })
  if (input.happened) {
    clauses.push({ sql: ADMIN_SYSTEM_MAIL_HAPPENED_SQL[input.happened], values: [] })
  }
  if (input.recipient) {
    clauses.push({
      sql: ADMIN_SQL.SYSTEM_MAIL_RECIPIENT,
      values: [input.recipient.trim().toLowerCase()],
    })
  }
  if (input.workspace) {
    clauses.push({ sql: ADMIN_SQL.SYSTEM_MAIL_WORKSPACE, values: [input.workspace] })
  }
  if (input.window) {
    clauses.push({ sql: ADMIN_SQL.SYSTEM_MAIL_SINCE, values: [input.window.from] })
    clauses.push({ sql: ADMIN_SQL.SYSTEM_MAIL_UNTIL, values: [input.window.to] })
  }
  return clauses
}

export const adminSystemMails = async (
  db: DashboardSqlDatabase,
  input: AdminSystemMailsInput,
): Promise<AdminListBody<AdminSystemMailRow>> => {
  const where = adminWhere(clausesOf(input))
  const [records, total] = await Promise.all([
    adminRows<AdminSystemMailRecord>(
      db,
      `${ADMIN_SQL.SYSTEM_MAILS}${where.sql}${ADMIN_SQL.SYSTEM_MAILS_ORDER}`,
      [...where.values, input.limit, input.offset],
    ),
    adminTotal(db, `${ADMIN_SQL.SYSTEM_MAILS_COUNT}${where.sql}`, where.values),
  ])
  return { data: records.map(rowOf), total, limit: input.limit, offset: input.offset }
}

export const adminSystemMailEventOf = (record: AdminSystemMailEventRecord): AdminSystemMailEvent => {
  const data = adminJson(record.data)
  const first = adminField(data, 'first')
  return {
    id: record.id,
    type: adminText(adminField(data, 'type')),
    at: adminIso(adminNumber(adminField(data, 'at'))),
    detail: adminTextOrNull(adminField(data, 'detail')),
    url: adminTextOrNull(adminField(data, 'url')),
    label: adminTextOrNull(adminField(data, 'label')),
    client: adminTextOrNull(adminField(data, 'client')),
    device: adminTextOrNull(adminField(data, 'device')),
    os: adminTextOrNull(adminField(data, 'os')),
    via: adminTextOrNull(adminField(data, 'via')),
    country: adminTextOrNull(adminField(data, 'country')),
    region: adminTextOrNull(adminField(data, 'region')),
    city: adminTextOrNull(adminField(data, 'city')),
    ip: adminTextOrNull(adminField(data, 'ip')),
    network: adminTextOrNull(adminField(data, 'network')),
    timezone: adminTextOrNull(adminField(data, 'timezone')),
    userAgent: adminTextOrNull(adminField(data, 'userAgent')),
    first: typeof first === 'boolean' ? first : null,
  }
}

const linksOf = (events: AdminSystemMailEvent[]): AdminSystemMailLink[] => {
  const links = new Map<string, AdminSystemMailLink>()
  for (const event of events) {
    if (event.type !== DASHBOARD_PLATFORM_EVENTS.EMAIL_CLICKED || !event.url) continue
    const held = links.get(event.url)
    links.set(
      event.url,
      held
        ? {
            ...held,
            label: held.label ?? event.label,
            clicks: held.clicks + 1,
            lastAt: held.lastAt > event.at ? held.lastAt : event.at,
          }
        : { url: event.url, label: event.label, clicks: 1, lastAt: event.at },
    )
  }
  return [...links.values()].toSorted((left, right) => right.clicks - left.clicks)
}

export const adminSystemMail = async (
  db: DashboardSqlDatabase,
  id: string,
): Promise<AdminSystemMailBody> => {
  const record = await adminRow<AdminSystemMailDetailRecord>(db, ADMIN_SQL.SYSTEM_MAIL, [id])
  if (!record) throw adminMissing()
  const data = adminJson(record.data)
  const counts = countsOf(data)
  const status = statusOf(adminText(adminField(data, 'outcome')), counts)
  const events = (
    await adminRows<AdminSystemMailEventRecord>(db, ADMIN_SQL.SYSTEM_MAIL_EVENTS, [
      id,
      ADMIN_SYSTEM_MAIL_EVENTS_MAX,
    ])
  ).map(adminSystemMailEventOf)
  return {
    id: record.id,
    createdAt: adminIso(adminNumber(record.createdAt)),
    updatedAt: adminIso(adminNumber(record.updatedAt)),
    letter: adminText(adminField(data, 'letter')),
    workspace: workspaceOf(adminField(data, 'aboutWorkspaceId'), record.workspaceName),
    to: adminText(adminField(data, 'to')),
    replyTo: adminTextOrNull(adminField(data, 'replyTo')),
    subject: adminText(adminField(data, 'subject')),
    status,
    providerId: adminTextOrNull(adminField(data, 'providerId')),
    failure:
      status === ADMIN_SYSTEM_MAIL_STATUSES.REFUSED
        ? adminTextOrNull(adminField(data, 'failure'))
        : null,
    html: adminText(adminField(data, 'html')),
    text: adminText(adminField(data, 'text')),
    opens: counts.opens,
    clicks: counts.clicks,
    counts,
    lastEventAt: adminIsoOrNull(adminField(data, 'lastEventAt')),
    links: linksOf(events),
    events,
  }
}
