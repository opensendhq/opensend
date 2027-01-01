import { ADMIN_EMAIL_ORIGINS } from '#api/constants/admin-contract'
import {
  ADMIN_EMAIL_EVENTS_MAX,
  ADMIN_EMAIL_RECIPIENTS_SHOWN,
  ADMIN_SQL,
} from '#api/constants/admin-data'
import { DASHBOARD_BODY_LOST } from '#api/constants/dashboard-bodies'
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
import { bodyRead } from '#api/lib/dashboard/mail-body'
import { adminMissing } from '#api/lib/admin/refusal'
import { adminWorkspaceOwners } from '#api/lib/admin/workspaces'
import type {
  AdminEmailAttachment,
  AdminEmailAutomation,
  AdminEmailBody,
  AdminEmailEvent,
  AdminEmailRow,
  AdminListBody,
} from '#api/types/interfaces/admin-contract'
import type {
  AdminClause,
  AdminEmailDetailRecord,
  AdminEmailRecord,
  AdminEmailsInput,
} from '#api/types/interfaces/admin-data'
import type { DashboardLetterParts, DashboardSqlDatabase } from '#api/types/interfaces/dashboard'
import type { DashboardFilesPort } from '#api/types/interfaces/dashboard-images'
import type { AdminEmailOrigin } from '#api/types/types/admin-contract'

const textsOf = (node: unknown): string[] =>
  Array.isArray(node) ? node.filter((entry): entry is string => typeof entry === 'string') : []

const listOf = (node: unknown): unknown[] => (Array.isArray(node) ? node : [])

const pairsOf = (node: unknown): Record<string, string> =>
  node !== null && typeof node === 'object' && !Array.isArray(node)
    ? Object.fromEntries(
        Object.entries(node).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
      )
    : {}

const sizeOf = (node: unknown): number | null =>
  typeof node === 'number' && Number.isFinite(node) ? node : null

const originOf = (automated: boolean, broadcastId: string): AdminEmailOrigin => {
  if (automated) return ADMIN_EMAIL_ORIGINS.AUTOMATION
  if (broadcastId) return ADMIN_EMAIL_ORIGINS.BROADCAST
  return ADMIN_EMAIL_ORIGINS.API
}

const emailRowOf = (record: AdminEmailRecord): AdminEmailRow => ({
  id: record.id,
  workspaceId: record.workspaceId,
  workspaceName: adminText(record.workspaceName),
  createdAt: adminIso(adminNumber(record.createdAt)),
  from: adminText(record.sender),
  to: textsOf(adminJson(adminText(record.recipients))).slice(0, ADMIN_EMAIL_RECIPIENTS_SHOWN),
  recipients: adminNumber(record.recipientCount),
  subject: adminText(record.subject),
  status: adminText(record.status),
  mode: adminText(record.mode),
  domain: adminText(record.domain),
  origin: originOf(adminNumber(record.automated) === 1, adminText(record.broadcastId)),
  scheduledAt: adminIsoOrNull(record.scheduledAt),
})

const originClauseOf = (origin: string): AdminClause | null => {
  if (origin === ADMIN_EMAIL_ORIGINS.AUTOMATION) return { sql: ADMIN_SQL.EMAIL_AUTOMATED, values: [] }
  if (origin === ADMIN_EMAIL_ORIGINS.BROADCAST) return { sql: ADMIN_SQL.EMAIL_BROADCAST, values: [] }
  if (origin === ADMIN_EMAIL_ORIGINS.API) return { sql: ADMIN_SQL.EMAIL_DIRECT, values: [] }
  return null
}

const clausesOf = (input: AdminEmailsInput): AdminClause[] => {
  const clauses: AdminClause[] = [{ sql: ADMIN_SQL.EMAIL_SCOPE, values: [] }]
  if (input.workspace) clauses.push({ sql: ADMIN_SQL.EMAIL_WORKSPACE, values: [input.workspace] })
  if (input.search) {
    const [lowered, typed, raised, titled] = adminSpellings(input.search)
    clauses.push({
      sql: ADMIN_SQL.EMAIL_SEARCH,
      values: [typed, lowered, typed, raised, titled, lowered, lowered],
    })
  }
  if (input.status) clauses.push({ sql: ADMIN_SQL.EMAIL_STATUS, values: [input.status] })
  if (input.mode) clauses.push({ sql: ADMIN_SQL.EMAIL_MODE, values: [input.mode] })
  const origin = originClauseOf(input.origin)
  if (origin) clauses.push(origin)
  if (input.window) {
    clauses.push({ sql: ADMIN_SQL.EMAIL_SINCE, values: [input.window.from] })
    clauses.push({ sql: ADMIN_SQL.EMAIL_UNTIL, values: [input.window.to] })
  }
  return clauses
}

export const adminEmails = async (
  db: DashboardSqlDatabase,
  input: AdminEmailsInput,
): Promise<AdminListBody<AdminEmailRow>> => {
  const where = adminWhere(clausesOf(input))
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

const eventOf = (node: unknown): AdminEmailEvent => ({
  status: adminText(adminField(node, 'type')),
  at: adminIso(adminNumber(adminField(node, 'at'))),
  detail: adminText(adminField(node, 'detail')),
})

const attachmentOf = (node: unknown): AdminEmailAttachment => ({
  filename: adminText(adminField(node, 'filename')),
  contentType: adminTextOrNull(adminField(node, 'contentType')),
  size: sizeOf(adminField(node, 'size')),
})

const automationOf = (node: unknown): AdminEmailAutomation | null =>
  node !== null && typeof node === 'object'
    ? {
        automationId: adminText(adminField(node, 'id')),
        runId: adminText(adminField(node, 'runId')),
        stepId: adminText(adminField(node, 'stepId')),
      }
    : null

const bodyOf = async (
  files: DashboardFilesPort | null,
  data: unknown,
): Promise<DashboardLetterParts> => {
  const html = adminTextOrNull(adminField(data, 'html'))
  const text = adminTextOrNull(adminField(data, 'text'))
  const key = adminTextOrNull(adminField(data, 'bodyKey'))
  if (!key) return { html, text }
  const parts = files && (await bodyRead(files, key))
  if (!parts) throw new Error(DASHBOARD_BODY_LOST)
  return { html: html ?? parts.html, text: text ?? parts.text }
}

export const adminEmail = async (
  db: DashboardSqlDatabase,
  files: DashboardFilesPort | null,
  id: string,
): Promise<AdminEmailBody> => {
  const record = await adminRow<AdminEmailDetailRecord>(db, ADMIN_SQL.EMAIL, [id])
  if (!record) throw adminMissing()
  const data = adminJson(record.data)
  const [owners, { html, text }] = await Promise.all([
    adminWorkspaceOwners(db, [record.workspaceId]),
    bodyOf(files, data),
  ])
  const to = textsOf(adminField(data, 'to'))
  const cc = textsOf(adminField(data, 'cc'))
  const bcc = textsOf(adminField(data, 'bcc'))
  const automation = automationOf(adminField(data, 'automation'))
  const broadcastId = adminTextOrNull(adminField(data, 'broadcastId'))
  return {
    id: record.id,
    workspaceId: record.workspaceId,
    workspaceName: adminText(record.workspaceName),
    createdAt: adminIso(adminNumber(record.createdAt)),
    updatedAt: adminIso(adminNumber(record.updatedAt)),
    from: adminText(adminField(data, 'from')),
    to,
    recipients: to.length + cc.length + bcc.length,
    subject: adminText(adminField(data, 'subject')),
    status: adminText(adminField(data, 'status')),
    mode: adminText(adminField(data, 'mode')),
    domain: adminText(adminField(data, 'domain')),
    origin: originOf(automation !== null, broadcastId ?? ''),
    scheduledAt: adminIsoOrNull(adminField(data, 'scheduledAt')),
    plan: adminTextOrNull(record.plan),
    owner: owners.get(record.workspaceId) ?? null,
    cc,
    bcc,
    replyTo: adminTextOrNull(adminField(data, 'replyTo')),
    html,
    text,
    headers: pairsOf(adminField(data, 'headers')),
    tags: pairsOf(adminField(data, 'tags')),
    attachments: listOf(adminField(data, 'attachments')).map(attachmentOf),
    templateId: adminTextOrNull(adminField(data, 'templateId')),
    topicId: adminTextOrNull(adminField(data, 'topicId')),
    broadcastId,
    automation,
    providerId: adminTextOrNull(adminField(data, 'providerId')),
    events: listOf(adminField(data, 'events'))
      .map(eventOf)
      .toSorted((left, right) => right.at.localeCompare(left.at))
      .slice(0, ADMIN_EMAIL_EVENTS_MAX),
  }
}
