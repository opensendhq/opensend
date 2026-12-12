import type {
  DashboardEmailExtras,
  DashboardEmailRow,
} from '#api/types/interfaces/dashboard'

export const emailPlain = (): DashboardEmailExtras => ({
  cc: [],
  bcc: [],
  replyTo: null,
  headers: {},
  tags: {},
  attachments: [],
  scheduledAt: null,
  templateId: null,
  topicId: null,
  automation: null,
})

export const recipientsOf = (row: DashboardEmailRow): number =>
  row.to.length + row.cc.length + row.bcc.length

export const emailEventOf = (row: DashboardEmailRow, detail: string): Record<string, unknown> => ({
  emailId: row.id,
  from: row.from,
  to: row.to,
  subject: row.subject,
  tags: row.tags,
  detail,
  createdAt: new Date(row.createdAt).toISOString(),
  templateId: row.templateId,
  broadcastId: row.broadcastId,
  mode: row.mode,
})
