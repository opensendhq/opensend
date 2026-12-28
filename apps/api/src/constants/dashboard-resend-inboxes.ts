import {
  DASHBOARD_INBOX_FOLDERS,
  DASHBOARD_THREAD_EMAILS_MAX,
  DASHBOARD_THREAD_QUERY_MAX,
  DASHBOARD_THREAD_QUERY_WORDS,
} from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_OBJECTS,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import type {
  DashboardResendDraftTypes,
  DashboardResendInboxObjects,
} from '#api/types/interfaces/dashboard-resend'
import type { DashboardInboxFolder } from '#api/types/types/dashboard-inboxes'
import type { DashboardWebhookEvent } from '#api/types/types/dashboard-sets'

export const DASHBOARD_RESEND_INBOX_OBJECTS: DashboardResendInboxObjects = {
  INBOX: 'inbox',
  AGENT: 'inbox_agent',
  LABEL: 'inbox_label',
  THREAD: 'inbox_thread',
  DRAFT: 'inbox_draft',
}

export const DASHBOARD_RESEND_PIPELINE_EVENTS: readonly DashboardWebhookEvent[] = [
  DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_CREATED,
  DASHBOARD_WEBHOOK_EVENTS.INBOX_EMAIL_RECEIVED,
  DASHBOARD_WEBHOOK_EVENTS.INBOX_EMAIL_SENT,
]

export const DASHBOARD_RESEND_DRAFT_TYPES: DashboardResendDraftTypes = {
  STANDALONE: 'standalone',
  REPLY: 'reply',
}

export const DASHBOARD_RESEND_THREAD_CURSOR: string = `${DASHBOARD_ID_PREFIXES.THREAD}_`

export const DASHBOARD_RESEND_THREAD_EMAILS_MAX: number = DASHBOARD_THREAD_EMAILS_MAX

export const DASHBOARD_RESEND_LIMIT_MAX: number = 100

export const DASHBOARD_RESEND_LIMIT_DIGITS: RegExp = /^\d{1,3}$/

export const DASHBOARD_RESEND_PEOPLE_MAX: number = 20

export const DASHBOARD_RESEND_LABELS_MAX: number = 50

export const DASHBOARD_RESEND_LIST_JOIN: string = ','

export const DASHBOARD_RESEND_FOLDERS: readonly DashboardInboxFolder[] = [
  DASHBOARD_INBOX_FOLDERS.INBOX,
  DASHBOARD_INBOX_FOLDERS.ARCHIVE,
  DASHBOARD_INBOX_FOLDERS.SPAM,
  DASHBOARD_INBOX_FOLDERS.SENT,
  DASHBOARD_INBOX_FOLDERS.TRASH,
]

export const DASHBOARD_RESEND_TIMESTAMP: RegExp =
  /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?)(?:Z|([+-]\d{2}):?(\d{2}))?$/i

export const DASHBOARD_RESEND_THREAD_LABELS_ADDED: number = 10

export const DASHBOARD_RESEND_LABELS_SHAPE: string = 'The `labels` must be a list of label IDs.'

export const DASHBOARD_RESEND_LABELS_ADDED: string = `The \`labels\` must hold 1 to ${DASHBOARD_RESEND_THREAD_LABELS_ADDED} label IDs.`

export const DASHBOARD_RESEND_GONE_LABEL: string = 'Label not found.'

export const DASHBOARD_RESEND_GONE: Record<string, string> = {
  [DASHBOARD_OBJECTS.INBOX]: 'Inbox not found.',
  [DASHBOARD_OBJECTS.INBOX_LABEL]: DASHBOARD_RESEND_GONE_LABEL,
  [DASHBOARD_OBJECTS.THREAD]: 'Thread not found.',
  [DASHBOARD_OBJECTS.THREAD_EMAIL]: 'Email not found.',
  [DASHBOARD_OBJECTS.DRAFT]: 'Draft not found.',
}

export const DASHBOARD_RESEND_GONE_SHAPE: RegExp = /^There is no ([a-z_]+) with the id .*$/s

export const DASHBOARD_RESEND_CURSOR_GONE: string =
  'The pagination cursor references an object that does not exist.'

export const DASHBOARD_RESEND_CURSOR_ONE: string =
  'You can only pass one of `before` or `after` for pagination.'

export const DASHBOARD_RESEND_LIMIT_SHAPE: string = `The pagination limit must be a number between 1 and ${DASHBOARD_RESEND_LIMIT_MAX}.`

export const DASHBOARD_RESEND_DATES_TURNED: string =
  'The `start_date` must be on or before the `end_date`.'

export const DASHBOARD_RESEND_DRAFT_PAIR: string =
  'Send `thread_id` and `reply_to_email_id` together, or neither for a draft of its own.'

export const DASHBOARD_RESEND_DRAFT_BLANK: string =
  'A draft must keep at least one recipient or content field.'

export const DASHBOARD_RESEND_DRAFT_CONTENT_ID: string =
  'attachments.content_id is not supported on a draft.'

export const DASHBOARD_RESEND_THREAD_CHANGE: string =
  'Send `read`, `folder` or both. Labels have endpoints of their own.'

export const dashboardResendLabelGone = (id: string): string => `Label "${id}" not found.`

export const dashboardResendRepeated = (name: string): string =>
  `The \`${name}\` parameter can only be sent once. Separate several values with commas.`

export const dashboardResendFlagShape = (name: string): string =>
  `The \`${name}\` parameter must be \`true\` or \`false\`.`

export const dashboardResendDateShape = (name: string): string =>
  `The \`${name}\` must be a valid ISO 8601 date.`

export const dashboardResendQueryLong = (length: number): string =>
  `The \`query\` parameter must be at most ${DASHBOARD_THREAD_QUERY_MAX} characters, but received ${length}.`

export const dashboardResendQueryWords = (words: number): string =>
  `The \`query\` parameter must contain at most ${DASHBOARD_THREAD_QUERY_WORDS} words, but received ${words}.`

export const dashboardResendPeopleMany = (name: string, values: number): string =>
  `The \`${name}\` parameter must contain at most ${DASHBOARD_RESEND_PEOPLE_MAX} values, but received ${values}.`

export const dashboardResendLabelsMany = (ids: number): string =>
  `The \`labels\` parameter must contain at most ${DASHBOARD_RESEND_LABELS_MAX} label IDs, but received ${ids}.`

export const dashboardResendFolderShape = (folder: string): string =>
  `The \`folders\` value "${folder}" must be one of: ${DASHBOARD_RESEND_FOLDERS.join(', ')}.`

export const dashboardResendCursorShape = (name: string, date: string): string =>
  `The \`${name}\` parameter must be a thread ID. To filter by date, use \`GET /inboxes/:id/threads/search\` with \`${date}\`.`
