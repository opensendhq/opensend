import {
  DASHBOARD_PLATFORM_TAG_EMAIL,
  DASHBOARD_PLATFORM_TAG_LETTER,
  DASHBOARD_PLATFORM_TAG_WORKSPACE,
} from '#api/constants/dashboard-platform'
import { DASHBOARD_ORDER_KEEP_MS } from '#api/constants/dashboard'
import { DASHBOARD_NOTICE_KEEP_MS } from '#api/constants/dashboard-notice-marks'
import { DASHBOARD_VISIT_KEEP_MS } from '#api/constants/dashboard-visits'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import type {
  DashboardHousekeepingRule,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'

export const DASHBOARD_ONE_LINE: RegExp = /^[^\r\n]*$/

export const DASHBOARD_EMAIL_HEADERS_MAX: number = 20

export const DASHBOARD_EMAIL_HEADER_NAME: RegExp = /^[A-Za-z0-9-]{1,64}$/

export const DASHBOARD_EMAIL_HEADER_VALUE: RegExp = /^[^\r\n]{1,998}$/

export const DASHBOARD_EMAIL_RESERVED_HEADERS: readonly string[] = [
  'from',
  'to',
  'cc',
  'bcc',
  'subject',
  'reply-to',
  'date',
  'message-id',
  'content-type',
  'content-transfer-encoding',
  'mime-version',
  'dkim-signature',
  'return-path',
  'received',
]

export const DASHBOARD_EMAIL_THREAD_HEADERS: readonly string[] = ['in-reply-to', 'references']

export const DASHBOARD_EMAIL_HEADERS_MANY: string = 'An email takes at most 20 headers of its own.'

export const DASHBOARD_EMAIL_HEADER_RESERVED: string =
  'That header is set by the service and cannot be given.'

export const DASHBOARD_EMAIL_TAGS_MAX: number = 10

export const DASHBOARD_EMAIL_TAG_PART: RegExp = /^[A-Za-z0-9_-]{1,256}$/

export const DASHBOARD_EMAIL_RESERVED_TAGS: readonly string[] = [
  DASHBOARD_PLATFORM_TAG_EMAIL,
  DASHBOARD_PLATFORM_TAG_WORKSPACE,
  DASHBOARD_PLATFORM_TAG_LETTER,
]

export const DASHBOARD_EMAIL_TAGS_MANY: string = 'An email takes at most 10 tags.'

export const DASHBOARD_EMAIL_TAG_RESERVED: string = 'That tag name is used by the service.'

export const DASHBOARD_BASE64_CHUNK: number = 32_768

export const DASHBOARD_ATTACHMENTS_MAX: number = 10

export const DASHBOARD_ATTACHMENTS_MAX_BYTES: number = 10_485_760

export const DASHBOARD_ATTACHMENT_CONTENT_MAX: number = 14_000_000

export const DASHBOARD_ATTACHMENT_NAME_MAX: number = 255

export const DASHBOARD_ATTACHMENT_NAME: RegExp = /^[^/\\\r\n]+$/

export const DASHBOARD_ATTACHMENT_TYPE_MAX: number = 120

export const DASHBOARD_ATTACHMENT_TYPE_LINE: string =
  'Give one media type on one line, such as application/pdf.'

export const DASHBOARD_ATTACHMENT_PATH_MAX: number = 2_000

export const DASHBOARD_ATTACHMENT_PATH_START: RegExp = /^https:\/\//

export const DASHBOARD_ATTACHMENT_PATH_HTTPS: string = 'Give an address that starts with https://.'

export const DASHBOARD_ATTACHMENT_ONE_SOURCE: string =
  'An attachment has either content, in base64, or a path to fetch it from.'

export const DASHBOARD_BASE64: RegExp = /^[A-Za-z0-9+/]*={0,2}$/

export const DASHBOARD_BASE64_PAD: string = '='

export const DASHBOARD_BASE64_GROUP: number = 4

export const DASHBOARD_BASE64_BYTES: number = 3

export const DASHBOARD_SCHEDULE_MAX_MS: number = 2_592_000_000

export const DASHBOARD_BATCH_MAX: number = 100

export const DASHBOARD_VARIABLE_MAX: number = 2_000

export const DASHBOARD_IDEMPOTENCY_HEADER: string = 'idempotency-key'

export const DASHBOARD_IDEMPOTENCY_FIELD: string = 'idempotencyKey'

export const DASHBOARD_IDEMPOTENCY_KEY: RegExp = /^[A-Za-z0-9_.:-]{1,256}$/

export const DASHBOARD_IDEMPOTENCY_TTL_MS: number = 86_400_000

export const DASHBOARD_SEND_KEY_JOIN: string = '.'

export const DASHBOARD_IDEMPOTENCY_BUSY_MS: number = 60_000

export const DASHBOARD_IDEMPOTENCY_SEPARATOR: string = ':'

export const DASHBOARD_SLOT: RegExp = /\{\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}\}/g

export const DASHBOARD_SLOT_MARKUP: RegExp =
  /\b(href|src)(\s*=\s*)(["'])\s*\{\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}\}\s*\3|\{\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}\}/gi

export const DASHBOARD_SLOT_OPENING: RegExp = /\{(?=\{)/g

export const DASHBOARD_SLOT_OPENING_HTML: string = '&#123;'

export const DASHBOARD_SLOT_OPENING_TEXT: string = '{ '

export const DASHBOARD_FILLED_SUBJECT_MAX: number = 1_000

export const dashboardFilledTooLong = (most: number): string =>
  `With its variables filled in, this would be longer than ${most.toLocaleString('en-US')} characters. Use shorter values or fewer variables.`

export const DASHBOARD_LETTER_MAX_BYTES: number = 1_800_000

export const DASHBOARD_JSON_BYTES_MOST: number = 6

export const DASHBOARD_LETTER_TOO_LARGE: string =
  'The HTML and the plain text of this email are too large to keep. Make them shorter.'

export const DASHBOARD_EMAIL_ROW_MAX_BYTES: number = 1_850_000

export const DASHBOARD_EMAIL_EVENTS_MAX: number = 100

export const DASHBOARD_RECIPIENT_FIELDS: readonly string[] = ['to', 'cc', 'bcc']

export const DASHBOARD_LETTER_REFUSED: DashboardTransportResult = {
  accepted: false,
  detail: DASHBOARD_LETTER_TOO_LARGE,
  providerId: null,
}

export const DASHBOARD_SENT_UNKEPT: string =
  'Emails of this batch went out and could not be stored.'

export const DASHBOARD_BATCH_CHARS_MAX: number = 10_000_000

export const DASHBOARD_BATCH_TOO_LARGE: string = `The emails of one batch hold at most ${DASHBOARD_BATCH_CHARS_MAX.toLocaleString('en-US')} characters of HTML and plain text together. Send the rest in another batch.`

export const DASHBOARD_EMAIL_SCHEDULED_DETAIL: string = 'Scheduled. It is sent at the time you set.'

export const DASHBOARD_EMAIL_CANCELED_DETAIL: string = 'Cancelled before it was sent.'

export const DASHBOARD_EMAIL_MOVED_DETAIL: string = 'Moved to another time.'

export const DASHBOARD_BATCH_ITEM: string = 'Email'

export const DASHBOARD_HOUSEKEEPING_BATCH: number = 500

export const DASHBOARD_SYSTEM_MAIL_KEEP_MS: number = 365 * 86_400_000

export const DASHBOARD_USAGE_REPORT_KEEP_MS: number = 90 * 86_400_000

export const DASHBOARD_HOUSEKEEPING: DashboardHousekeepingRule[] = [
  { collection: DASHBOARD_COLLECTIONS.IDEMPOTENCY, ageMs: 86_400_000 },
  { collection: DASHBOARD_COLLECTIONS.THROTTLES, ageMs: 86_400_000 },
  { collection: DASHBOARD_COLLECTIONS.PLATFORM_EVENTS, ageMs: 604_800_000 },
  { collection: DASHBOARD_COLLECTIONS.NOTICES, ageMs: DASHBOARD_NOTICE_KEEP_MS },
  { collection: DASHBOARD_COLLECTIONS.USAGE_REPORTS, ageMs: DASHBOARD_USAGE_REPORT_KEEP_MS },
  { collection: DASHBOARD_COLLECTIONS.VISITS, ageMs: DASHBOARD_VISIT_KEEP_MS },
  { collection: DASHBOARD_COLLECTIONS.WORKSPACE_ORDERS, ageMs: DASHBOARD_ORDER_KEEP_MS },
  { collection: DASHBOARD_COLLECTIONS.SYSTEM_MAILS, ageMs: DASHBOARD_SYSTEM_MAIL_KEEP_MS },
  { collection: DASHBOARD_COLLECTIONS.SYSTEM_MAIL_EVENTS, ageMs: DASHBOARD_SYSTEM_MAIL_KEEP_MS },
]

export const DASHBOARD_LINE_BREAKS: RegExp = /[\r\n]+/g
