import type { DashboardMethod } from '#api/types/interfaces/dashboard'
import type { DashboardThreadSearch } from '#api/types/interfaces/dashboard-inboxes'
import type { DashboardObjects } from '#api/types/interfaces/dashboard-sets'
import type { DashboardInboxFlag, DashboardInboxFolder } from '#api/types/types/dashboard-inboxes'
import type {
  DashboardResendAnswer,
  DashboardResendErrorName,
} from '#api/types/types/dashboard-resend'
import type {
  DashboardHttpMethod,
  DashboardImportResource,
} from '#api/types/types/dashboard-sets'

export interface DashboardResendErrors {
  MISSING_API_KEY: 'missing_api_key'
  INVALID_API_KEY: 'invalid_api_key'
  RESTRICTED_API_KEY: 'restricted_api_key'
  NOT_FOUND: 'not_found'
  VALIDATION_ERROR: 'validation_error'
  MISSING_REQUIRED_FIELD: 'missing_required_field'
  INVALID_PARAMETER: 'invalid_parameter'
  INVALID_ATTACHMENT: 'invalid_attachment'
  INVALID_IDEMPOTENCY_KEY: 'invalid_idempotency_key'
  INVALID_IDEMPOTENT_REQUEST: 'invalid_idempotent_request'
  CONCURRENT_IDEMPOTENT_REQUESTS: 'concurrent_idempotent_requests'
  MONTHLY_QUOTA_EXCEEDED: 'monthly_quota_exceeded'
  RATE_LIMIT_EXCEEDED: 'rate_limit_exceeded'
  APPLICATION_ERROR: 'application_error'
}

export interface DashboardResendRecordKinds {
  DKIM: 'DKIM'
  SPF: 'SPF'
}

export interface DashboardResendNouns {
  SEGMENT: 'segment'
  AUDIENCE: 'audience'
}

export interface DashboardResendPage<Item> {
  hasMore: boolean
  data: Item[]
}

export interface DashboardResendBatchModes {
  STRICT: 'strict'
  PERMISSIVE: 'permissive'
}

export interface DashboardResendFault {
  statusCode: number
  name: DashboardResendErrorName
  message: string
}

export interface DashboardResendRequest {
  body: unknown
  query: Record<string, string | undefined>
  queries: Record<string, string[] | undefined>
  params: Record<string, string>
  headers: Headers
  now: number
  local: (kind: DashboardImportResource, id: string) => Promise<string>
}

export interface DashboardResendRoute {
  verb: DashboardHttpMethod
  path: string
  method: DashboardMethod
  answer: DashboardResendAnswer
}

export interface DashboardResendTag {
  name?: unknown
  value?: unknown
}

export interface DashboardResendAttachment {
  filename?: unknown
  content?: unknown
  path?: unknown
  content_type?: unknown
  contentType?: unknown
  content_id?: unknown
  contentId?: unknown
}

export interface DashboardResendFiles {
  html: unknown
  attachments?: unknown
}

export interface DashboardResendBuffer {
  type?: unknown
  data?: unknown
}

export interface DashboardResendTemplate {
  id?: unknown
  variables?: unknown
}

export interface DashboardResendEmail {
  from?: unknown
  to?: unknown
  cc?: unknown
  bcc?: unknown
  reply_to?: unknown
  replyTo?: unknown
  subject?: unknown
  html?: unknown
  text?: unknown
  headers?: unknown
  tags?: unknown
  attachments?: unknown
  scheduled_at?: unknown
  scheduledAt?: unknown
  template?: unknown
  topic_id?: unknown
  topicId?: unknown
}

export interface DashboardResendSent {
  id: string
}

export interface DashboardResendInboxObjects {
  INBOX: 'inbox'
  AGENT: 'inbox_agent'
  LABEL: 'inbox_label'
  THREAD: 'inbox_thread'
  DRAFT: 'inbox_draft'
}

export interface DashboardResendDraftTypes {
  STANDALONE: 'standalone'
  REPLY: 'reply'
}

export interface DashboardResendCursor {
  limit: number
  after?: string
  before?: string
}

export interface DashboardResendDraftPlace {
  thread: string
  email: string
}

export interface DashboardResendWanted {
  folders: DashboardInboxFolder[]
  labels: string[]
  read: DashboardInboxFlag | null
  search: DashboardThreadSearch
}

export interface DashboardResendEmailRef {
  object: DashboardObjects['EMAIL']
  id: string
}

export interface DashboardResendEmailItem extends DashboardResendEmailRef {
  to: string[]
  from: string
  created_at: string
  subject: string
  bcc: string[] | null
  cc: string[] | null
  reply_to: string[] | null
  last_event: string
  topic_id: string | null
  scheduled_at: string | null
}

export interface DashboardResendSentTag {
  name: string
  value: string
}

export interface DashboardResendEmailView extends DashboardResendEmailItem {
  html: string | null
  text: string | null
  tags: DashboardResendSentTag[]
}

export interface DashboardResendList<Item> {
  object: DashboardObjects['LIST']
  has_more: boolean
  data: Item[]
}

export interface DashboardResendBatchError {
  index: number
  message: string
}

export interface DashboardResendBatch {
  data: DashboardResendSent[]
  errors?: DashboardResendBatchError[]
}

export interface DashboardResendBatchEntry {
  index: number
  letter: Record<string, unknown> | null
  message: string
}
