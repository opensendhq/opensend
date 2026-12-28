import { DASHBOARD_BATCH_MAX } from '#api/constants/dashboard-emails'
import {
  DASHBOARD_EMAIL_KEY,
  DASHBOARD_FIRST_NAME_KEY,
  DASHBOARD_LAST_NAME_KEY,
  DASHBOARD_UNSUBSCRIBE_KEY,
} from '#api/constants/dashboard-broadcasts'
import {
  DASHBOARD_BROADCAST_STATUSES,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_ERROR_CODES,
  DASHBOARD_KEY_ACCESS,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import type {
  DashboardResendBatchModes,
  DashboardResendErrors,
  DashboardResendNouns,
  DashboardResendRecordKinds,
} from '#api/types/interfaces/dashboard-resend'
import type { DashboardResendErrorName } from '#api/types/types/dashboard-resend'
import type {
  DashboardBroadcastStatus,
  DashboardEmailStatus,
  DashboardErrorCode,
  DashboardKeyAccessLevel,
  DashboardRefusal,
} from '#api/types/types/dashboard-sets'

export const DASHBOARD_RESEND_ERRORS: DashboardResendErrors = {
  MISSING_API_KEY: 'missing_api_key',
  INVALID_API_KEY: 'invalid_api_key',
  RESTRICTED_API_KEY: 'restricted_api_key',
  NOT_FOUND: 'not_found',
  VALIDATION_ERROR: 'validation_error',
  MISSING_REQUIRED_FIELD: 'missing_required_field',
  INVALID_PARAMETER: 'invalid_parameter',
  INVALID_ATTACHMENT: 'invalid_attachment',
  INVALID_IDEMPOTENCY_KEY: 'invalid_idempotency_key',
  INVALID_IDEMPOTENT_REQUEST: 'invalid_idempotent_request',
  CONCURRENT_IDEMPOTENT_REQUESTS: 'concurrent_idempotent_requests',
  MONTHLY_QUOTA_EXCEEDED: 'monthly_quota_exceeded',
  RATE_LIMIT_EXCEEDED: 'rate_limit_exceeded',
  APPLICATION_ERROR: 'application_error',
}

export const DASHBOARD_RESEND_BATCH_MODES: DashboardResendBatchModes = {
  STRICT: 'strict',
  PERMISSIVE: 'permissive',
}

export const DASHBOARD_RESEND_ERROR_STATUS: Partial<Record<DashboardResendErrorName, number>> = {
  [DASHBOARD_RESEND_ERRORS.MISSING_API_KEY]: 401,
  [DASHBOARD_RESEND_ERRORS.INVALID_API_KEY]: 403,
  [DASHBOARD_RESEND_ERRORS.RESTRICTED_API_KEY]: 401,
  [DASHBOARD_RESEND_ERRORS.NOT_FOUND]: 404,
  [DASHBOARD_RESEND_ERRORS.MISSING_REQUIRED_FIELD]: 422,
  [DASHBOARD_RESEND_ERRORS.INVALID_PARAMETER]: 422,
  [DASHBOARD_RESEND_ERRORS.INVALID_ATTACHMENT]: 422,
  [DASHBOARD_RESEND_ERRORS.INVALID_IDEMPOTENCY_KEY]: 400,
  [DASHBOARD_RESEND_ERRORS.INVALID_IDEMPOTENT_REQUEST]: 409,
  [DASHBOARD_RESEND_ERRORS.CONCURRENT_IDEMPOTENT_REQUESTS]: 409,
  [DASHBOARD_RESEND_ERRORS.MONTHLY_QUOTA_EXCEEDED]: 429,
  [DASHBOARD_RESEND_ERRORS.RATE_LIMIT_EXCEEDED]: 429,
}

export const DASHBOARD_RESEND_FAULT_STATUS: number = 422

export const DASHBOARD_RESEND_KIND_ERRORS: Record<DashboardErrorCode, DashboardResendErrorName> = {
  [DASHBOARD_ERROR_CODES.UNAUTHORIZED]: DASHBOARD_RESEND_ERRORS.INVALID_API_KEY,
  [DASHBOARD_ERROR_CODES.FORBIDDEN]: DASHBOARD_RESEND_ERRORS.RESTRICTED_API_KEY,
  [DASHBOARD_ERROR_CODES.NOT_FOUND]: DASHBOARD_RESEND_ERRORS.NOT_FOUND,
  [DASHBOARD_ERROR_CODES.VALIDATION_ERROR]: DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR,
  [DASHBOARD_ERROR_CODES.CONFLICT]: DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR,
  [DASHBOARD_ERROR_CODES.LIMIT_REACHED]: DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR,
  [DASHBOARD_ERROR_CODES.UNAVAILABLE]: DASHBOARD_RESEND_ERRORS.APPLICATION_ERROR,
  [DASHBOARD_ERROR_CODES.RATE_LIMITED]: DASHBOARD_RESEND_ERRORS.RATE_LIMIT_EXCEEDED,
  [DASHBOARD_ERROR_CODES.INTERNAL_ERROR]: DASHBOARD_RESEND_ERRORS.APPLICATION_ERROR,
}

export const DASHBOARD_RESEND_REFUSAL_ERRORS: Partial<
  Record<DashboardRefusal, DashboardResendErrorName>
> = {
  [DASHBOARD_REFUSALS.IDEMPOTENCY_MISMATCH]: DASHBOARD_RESEND_ERRORS.INVALID_IDEMPOTENT_REQUEST,
  [DASHBOARD_REFUSALS.IDEMPOTENCY_BUSY]: DASHBOARD_RESEND_ERRORS.CONCURRENT_IDEMPOTENT_REQUESTS,
  [DASHBOARD_REFUSALS.EMAIL_LIMIT]: DASHBOARD_RESEND_ERRORS.MONTHLY_QUOTA_EXCEEDED,
  [DASHBOARD_REFUSALS.ATTACHMENTS_TOO_LARGE]: DASHBOARD_RESEND_ERRORS.INVALID_ATTACHMENT,
  [DASHBOARD_REFUSALS.EMAIL_NO_SENDER]: DASHBOARD_RESEND_ERRORS.MISSING_REQUIRED_FIELD,
  [DASHBOARD_REFUSALS.EMAIL_NO_SUBJECT]: DASHBOARD_RESEND_ERRORS.MISSING_REQUIRED_FIELD,
  [DASHBOARD_REFUSALS.EMAIL_NO_BODY]: DASHBOARD_RESEND_ERRORS.MISSING_REQUIRED_FIELD,
  [DASHBOARD_REFUSALS.LABEL_MISSING]: DASHBOARD_RESEND_ERRORS.NOT_FOUND,
  [DASHBOARD_REFUSALS.FILE_UNREADABLE]: DASHBOARD_RESEND_ERRORS.INVALID_ATTACHMENT,
  [DASHBOARD_REFUSALS.DRAFT_FILE]: DASHBOARD_RESEND_ERRORS.INVALID_ATTACHMENT,
  [DASHBOARD_REFUSALS.FORWARD_FILE]: DASHBOARD_RESEND_ERRORS.INVALID_ATTACHMENT,
}

export const DASHBOARD_RESEND_REFUSAL_STATUS: Partial<Record<DashboardRefusal, number>> = {
  [DASHBOARD_REFUSALS.LABEL_TAKEN]: DASHBOARD_RESEND_FAULT_STATUS,
  [DASHBOARD_REFUSALS.LABEL_LIMIT]: DASHBOARD_RESEND_FAULT_STATUS,
  [DASHBOARD_REFUSALS.FORWARD_BODY]: DASHBOARD_RESEND_FAULT_STATUS,
}

export const DASHBOARD_RESEND_LAST_EVENTS: Record<DashboardEmailStatus, string> = {
  [DASHBOARD_EMAIL_STATUSES.QUEUED]: 'queued',
  [DASHBOARD_EMAIL_STATUSES.SENT]: 'sent',
  [DASHBOARD_EMAIL_STATUSES.DELIVERED]: 'delivered',
  [DASHBOARD_EMAIL_STATUSES.DELAYED]: 'delivery_delayed',
  [DASHBOARD_EMAIL_STATUSES.BOUNCED]: 'bounced',
  [DASHBOARD_EMAIL_STATUSES.OPENED]: 'opened',
  [DASHBOARD_EMAIL_STATUSES.CLICKED]: 'clicked',
  [DASHBOARD_EMAIL_STATUSES.COMPLAINED]: 'complained',
  [DASHBOARD_EMAIL_STATUSES.FAILED]: 'failed',
  [DASHBOARD_EMAIL_STATUSES.SCHEDULED]: 'scheduled',
  [DASHBOARD_EMAIL_STATUSES.CANCELED]: 'canceled',
}

export const DASHBOARD_RESEND_BATCH_HEADER: string = 'x-batch-validation'

export const DASHBOARD_RESEND_REPLAYED_HEADER: string = 'idempotent-replayed'

export const DASHBOARD_RESEND_PAGE_SIZE: number = 20

export const DASHBOARD_RESEND_KEY_MAX: number = 256

export const DASHBOARD_RESEND_BUFFER_TYPE: string = 'Buffer'

export const DASHBOARD_RESEND_BYTES_CHUNK: number = 8192

export const DASHBOARD_RESEND_SPACE: RegExp = /\s+/g

export const DASHBOARD_RESEND_RELATIVE_TIME: RegExp = /^in\s+(\d{1,5})\s*([a-z]+)$/i

export const DASHBOARD_RESEND_TIME_UNITS: Record<string, number> = {
  s: 1000,
  sec: 1000,
  secs: 1000,
  second: 1000,
  seconds: 1000,
  m: 60_000,
  min: 60_000,
  mins: 60_000,
  minute: 60_000,
  minutes: 60_000,
  h: 3_600_000,
  hr: 3_600_000,
  hrs: 3_600_000,
  hour: 3_600_000,
  hours: 3_600_000,
  d: 86_400_000,
  day: 86_400_000,
  days: 86_400_000,
  w: 604_800_000,
  week: 604_800_000,
  weeks: 604_800_000,
}

export const DASHBOARD_RESEND_FIELD_NAMES: Record<string, string> = {
  replyTo: 'reply_to',
  scheduledAt: 'scheduled_at',
  contentType: 'content_type',
  idempotencyKey: 'Idempotency-Key',
  topicId: 'topic_id',
  fromName: 'from_name',
  addLabels: 'labels',
  removeLabels: 'labels',
  replyAll: 'reply_all',
}

export const DASHBOARD_RESEND_FIELD_WORD: RegExp =
  /\b(replyTo|scheduledAt|contentType|idempotencyKey|topicId|fromName|addLabels|removeLabels|replyAll)\b/g

export const DASHBOARD_RESEND_FIELD_STARTS: Record<string, string> = {
  'agent.': '',
  address: 'email_address',
}

export const DASHBOARD_RESEND_FIELD_START: RegExp = /^(?:agent\.|address(?=[ :.]))/

export const DASHBOARD_RESEND_JSON_MESSAGE: string = 'The request body is not valid JSON.'

export const DASHBOARD_RESEND_OBJECT_MESSAGE: string = 'The request body must be a JSON object.'

export const DASHBOARD_RESEND_BATCH_ARRAY_MESSAGE: string = 'Send an array of emails.'

export const DASHBOARD_RESEND_BATCH_MANY_MESSAGE: string = `A batch takes at most ${DASHBOARD_BATCH_MAX} emails.`

export const DASHBOARD_RESEND_BATCH_FIELD_MESSAGE: string =
  'A batch takes no attachments and no schedule here. Send that email by itself.'

export const DASHBOARD_RESEND_REPLY_MESSAGE: string = 'reply_to takes one address here.'

export const DASHBOARD_RESEND_TAGS_MESSAGE: string =
  'tags must be a list of objects with a name and a value.'

export const DASHBOARD_RESEND_ATTACHMENTS_MESSAGE: string = 'attachments must be a list of files.'

export const DASHBOARD_RESEND_SCHEDULE_MESSAGE: string =
  'scheduled_at must be an ISO 8601 time, or a phrase such as "in 10 minutes".'

export const DASHBOARD_RESEND_SCHEDULE_MISSING_MESSAGE: string = 'scheduled_at is required.'

export const DASHBOARD_RESEND_KEY_LONG_MESSAGE: string =
  'The Idempotency-Key header takes at most 256 characters.'

export const DASHBOARD_RESEND_BATCH_ITEM: string = 'emails'

export const dashboardResendMissing = (verb: string, path: string): string =>
  `${verb} ${path} is not part of the Resend-compatible API here.`

export const DASHBOARD_RESEND_RECORD_KINDS: DashboardResendRecordKinds = {
  DKIM: 'DKIM',
  SPF: 'SPF',
}

export const DASHBOARD_RESEND_NOUNS: DashboardResendNouns = {
  SEGMENT: 'segment',
  AUDIENCE: 'audience',
}

export const DASHBOARD_RESEND_DKIM_HOST: string = '_domainkey'

export const DASHBOARD_RESEND_CAPABILITIES: Record<string, string> = {
  sending: 'enabled',
  receiving: 'enabled',
}

export const DASHBOARD_RESEND_PERMISSIONS: Record<string, DashboardKeyAccessLevel> = {
  full_access: DASHBOARD_KEY_ACCESS.FULL,
  sending_access: DASHBOARD_KEY_ACCESS.SENDING,
}

export const DASHBOARD_RESEND_BROADCAST_STATUSES: Record<DashboardBroadcastStatus, string> = {
  [DASHBOARD_BROADCAST_STATUSES.DRAFT]: 'draft',
  [DASHBOARD_BROADCAST_STATUSES.SCHEDULED]: 'queued',
  [DASHBOARD_BROADCAST_STATUSES.SENDING]: 'queued',
  [DASHBOARD_BROADCAST_STATUSES.SENT]: 'sent',
}

export const DASHBOARD_RESEND_SLOT_NAMES: Record<string, string> = {
  [DASHBOARD_FIRST_NAME_KEY]: 'FIRST_NAME',
  [DASHBOARD_LAST_NAME_KEY]: 'LAST_NAME',
  [DASHBOARD_EMAIL_KEY]: 'EMAIL',
  [DASHBOARD_UNSUBSCRIBE_KEY]: 'RESEND_UNSUBSCRIBE_URL',
}

export const DASHBOARD_RESEND_UNTITLED: string = 'Untitled'

export const DASHBOARD_RESEND_VARIABLE_TYPE: string = 'string'

export const DASHBOARD_RESEND_DOMAIN_LATER: readonly string[] = [
  'custom_return_path',
  'tracking_subdomain',
  'tls',
  'capabilities',
]

export const DASHBOARD_RESEND_BROADCAST_LATER: readonly string[] = ['preview_text']

export const DASHBOARD_RESEND_TOPICS_MESSAGE: string =
  'topics is a list of objects, each with the id of a topic and a subscription of opt_in or opt_out.'

export const DASHBOARD_RESEND_TOPIC_NOUN: string = 'topic'

export const DASHBOARD_RESEND_PROPERTY_NOUN: string = 'contact_property'

export const DASHBOARD_RESEND_SEND_NOW_MESSAGE: string =
  'send is not supported while a broadcast is made here. Make it first, then call send.'

export const DASHBOARD_RESEND_SEGMENTS_MESSAGE: string =
  'segments is a list of objects, each with the id of a segment.'

export const DASHBOARD_RESEND_PAGING_MESSAGE: string =
  'after and before are not supported for this list here. Raise limit to read more.'

export const DASHBOARD_RESEND_ATTACHMENT_OBJECT: string = 'attachment'

export const dashboardResendUnsupported = (field: string): string =>
  `${field} is not supported here yet. Leave it out.`

export const dashboardResendNoEvent = (event: string): string =>
  `events: ${event} does not exist here.`
