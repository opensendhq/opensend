import { DASHBOARD_EMAIL_STATUSES, DASHBOARD_ID_PREFIXES } from '#api/constants/dashboard-sets'
import { DAY_MS, MINUTE_MS } from '#api/constants/generals'
import { KIB } from '#api/constants/images'
import type {
  DashboardThreadQueryKeys,
  DashboardThreadStatuses,
  DashboardDraftKinds,
  DashboardDraftStates,
  DashboardInboxActions,
  DashboardInboxAgent,
  DashboardInboxDirections,
  DashboardInboxFlags,
  DashboardInboxFolders,
  DashboardInboxJoining,
  DashboardInboxMoves,
  DashboardInboxSources,
  DashboardInboxStart,
  DashboardInboxSteps,
  DashboardInboxTones,
} from '#api/types/interfaces/dashboard-inboxes'
import type {
  DashboardInboxFolder,
  DashboardThreadPersonKey,
} from '#api/types/types/dashboard-inboxes'
import type { DashboardEmailStatus } from '#api/types/types/dashboard-sets'

export const DASHBOARD_INBOX_FOLDERS: DashboardInboxFolders = {
  INBOX: 'inbox',
  ARCHIVE: 'archive',
  SENT: 'sent',
  SPAM: 'spam',
  TRASH: 'trash',
}

export const DASHBOARD_INBOX_DIRECTIONS: DashboardInboxDirections = {
  INBOUND: 'inbound',
  OUTBOUND: 'outbound',
}

export const DASHBOARD_INBOX_TONES: DashboardInboxTones = {
  CONCISE_PROFESSIONAL: 'concise_professional',
  CONCISE_CASUAL: 'concise_casual',
  EXPANDED_PROFESSIONAL: 'expanded_professional',
  EXPANDED_CASUAL: 'expanded_casual',
}

export const DASHBOARD_INBOX_ACTIONS: DashboardInboxActions = {
  DRAFT_REPLY: 'draft_reply',
  FORWARD_THREAD: 'forward_thread',
  ADD_LABELS: 'add_labels',
  ASSIGN_THREAD: 'assign_thread',
  MARK_AS_SPAM: 'mark_as_spam',
  ARCHIVE: 'archive',
  MOVE_TO_TRASH: 'move_to_trash',
}

export const DASHBOARD_INBOX_SOURCES: DashboardInboxSources = {
  API: 'api',
  DASHBOARD: 'dashboard',
  AGENT: 'agent',
  SYSTEM: 'system',
}

export const DASHBOARD_INBOX_FLAGS: DashboardInboxFlags = {
  YES: 'yes',
  NO: 'no',
}

export const DASHBOARD_INBOX_STEPS: DashboardInboxSteps = {
  JOIN: 'join',
  AGENT: 'agent',
}

export const DASHBOARD_DRAFT_KINDS: DashboardDraftKinds = {
  NEW: 'new',
  REPLY: 'reply',
  FORWARD: 'forward',
}

export const DASHBOARD_DRAFT_STATES: DashboardDraftStates = {
  OPEN: 'open',
  SENDING: 'sending',
  SENT: 'sent',
}

export const DASHBOARD_INBOX_AGENT_OFF: DashboardInboxAgent = {
  instructions: null,
  tone: null,
  actions: [],
}

export const DASHBOARD_INBOX_START: DashboardInboxStart = {
  labels: [],
  agent: DASHBOARD_INBOX_AGENT_OFF,
  early: false,
}

export const DASHBOARD_INBOX_JOINING: DashboardInboxJoining = {
  threadId: null,
  source: DASHBOARD_INBOX_SOURCES.API,
  author: null,
  files: [],
}

export const DASHBOARD_INBOX_JOINED_STATUSES: readonly DashboardEmailStatus[] = [
  DASHBOARD_EMAIL_STATUSES.QUEUED,
  DASHBOARD_EMAIL_STATUSES.SENT,
  DASHBOARD_EMAIL_STATUSES.DELIVERED,
  DASHBOARD_EMAIL_STATUSES.DELAYED,
  DASHBOARD_EMAIL_STATUSES.OPENED,
  DASHBOARD_EMAIL_STATUSES.CLICKED,
]

export const DASHBOARD_INBOX_MOVES: DashboardInboxMoves = {
  INBOX: 'inbox',
  ARCHIVE: 'archive',
  SPAM: 'spam',
  TRASH: 'trash',
}

export const DASHBOARD_INBOX_WIDE_FOLDERS: readonly DashboardInboxFolder[] = [
  DASHBOARD_INBOX_FOLDERS.INBOX,
  DASHBOARD_INBOX_FOLDERS.ARCHIVE,
  DASHBOARD_INBOX_FOLDERS.SENT,
]

export const DASHBOARD_INBOXES_MAX: number = 1_000

export const DASHBOARD_INBOX_ADDRESS_FIELD: string = 'address'

export const DASHBOARD_INBOX_RECEIVING_FIELD: string = 'receivingAddress'

export const DASHBOARD_INBOX_BLOCKED_FIELD: string = 'blocked'

export const DASHBOARD_FORWARD_LOCAL: string = 'fwd-'

export const DASHBOARD_FORWARD_ADDRESS: RegExp = /^fwd-[0-9a-f]{32}@/

export const DASHBOARD_BLOCKED_MAX: number = 200

export const DASHBOARD_BLOCKED_DOMAIN: RegExp =
  /^@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/

export const DASHBOARD_BLOCKED_SHAPE: string =
  'Give an address, such as `sender@example.com`, or a whole domain, as `@example.com`.'

export const DASHBOARD_BLOCKED_MANY: string = `An inbox takes ${DASHBOARD_BLOCKED_MAX} blocked senders at most. Block a whole domain, or take some off.`

export const DASHBOARD_INBOX_ID_FIELD: string = 'inboxId'

export const DASHBOARD_THREAD_ID_FIELD: string = 'threadId'

export const DASHBOARD_THREAD_TOPIC_FIELD: string = 'topic'

export const DASHBOARD_THREAD_SHELF_FIELD: string = 'shelf'

export const DASHBOARD_THREAD_WAITING_FIELD: string = 'waiting'

export const DASHBOARD_THREAD_SENT_FIELD: string = 'sentIn'

export const DASHBOARD_EMAIL_DIRECTION_FIELD: string = 'direction'

export const DASHBOARD_DRAFT_OPEN_FIELD: string = 'openIn'

export const DASHBOARD_EMAIL_MESSAGE_FIELD: string = 'messageId'

export const DASHBOARD_INBOX_JOIN: string = '/'

export const DASHBOARD_INBOX_LOCAL_MAX: number = 64

export const DASHBOARD_INBOX_LOCAL: RegExp = /^[a-z0-9_%-]+(?:\.[a-z0-9_%-]+)*$/

export const DASHBOARD_INBOX_LOCAL_SHAPE: string =
  'Before the @, an inbox takes letters, digits and . _ % - only, 64 at most, with no dot first, last or twice in a row.'

export const DASHBOARD_INBOX_NAME_MAX: number = 64

export const DASHBOARD_INBOX_FROM_NAME_MAX: number = 78

export const DASHBOARD_INBOX_FROM_NAME: RegExp = /^[^:<>\p{Cc}]*$/u

export const DASHBOARD_INBOX_FROM_NAME_SHAPE: string =
  'A sender name takes no colon, no angle bracket and no line break.'

export const DASHBOARD_INBOX_NAMED_DOMAIN: RegExp = /[^\s@"'(),;]+@([^\s@"'(),;]+)/g

export const DASHBOARD_INBOX_NAMED_FOREIGN: string =
  'An address in the sender name has to be on a verified domain of this workspace.'

export const DASHBOARD_INBOX_PLAIN_NAME: RegExp = /^[\p{L}\p{N} !#$%&'*+/=?^_`{|}~-]+$/u

export const DASHBOARD_INBOX_NAME_ESCAPED: RegExp = /["\\]/g

export const DASHBOARD_INBOX_NOTHING: string = 'Give at least one field to change.'

export const DASHBOARD_INBOX_INSTRUCTIONS_MAX: number = 4_000

export const DASHBOARD_LABELS_MAX: number = 100

export const DASHBOARD_LABEL_NAME_MAX: number = 64

export const DASHBOARD_LABEL_COLOR: RegExp = /^#[0-9A-Fa-f]{6}$/

export const DASHBOARD_LABEL_COLOR_MESSAGE: string =
  'A colour is # and six hex digits, such as #2563EB.'

export const DASHBOARD_LABEL_COLORS: readonly string[] = [
  '#2563EB',
  '#0891B2',
  '#059669',
  '#65A30D',
  '#CA8A04',
  '#EA580C',
  '#DC2626',
  '#DB2777',
  '#9333EA',
  '#4F46E5',
]

export const DASHBOARD_INBOX_ADDRESS_MARK: string = '@'

export const DASHBOARD_INBOX_MX_HOSTS: readonly string[] = ['', '@']

export const DASHBOARD_ASSIGNEE_NOBODY: string = 'none'

export const DASHBOARD_NOTE_MAX: number = 10_000

export const DASHBOARD_NOTES_MAX: number = 200

export const DASHBOARD_THREAD_PEOPLE_MAX: number = 50

export const DASHBOARD_THREAD_PEOPLE_CHARS: number = 5_000

export const DASHBOARD_THREAD_REFERENCES_MAX: number = 50

export const DASHBOARD_THREAD_REFERENCES_CHARS: number = 6_000

export const DASHBOARD_THREAD_REFERENCES_LENGTH: number = 900

export const DASHBOARD_THREAD_SNIPPET_MAX: number = 160

export const DASHBOARD_THREAD_EXCERPT_MAX: number = 4_000

export const DASHBOARD_THREAD_TOPIC_MAX: number = 200

export const DASHBOARD_THREAD_EMAILS_MAX: number = 50

export const DASHBOARD_THREAD_EMAILS_SIZE: number = 25

export const DASHBOARD_THREAD_BODY_GONE: string = 'This email is no longer kept.'

export const DASHBOARD_THREAD_BODY_LEFT_OUT: string =
  'The emails asked for are too long to answer together, so this older one comes without its text. Read it by itself with `inbound.get` or `emails.get`, or ask for fewer at a time.'

export const DASHBOARD_THREAD_BODIES_MAX: number = 4_000_000

export const DASHBOARD_LABEL_PREFIX: string = `${DASHBOARD_ID_PREFIXES.LABEL}_`

export const DASHBOARD_THREAD_QUERY_MAX: number = 256

export const DASHBOARD_THREAD_QUERY_WORDS: number = 32

export const DASHBOARD_THREAD_QUERY_PART: RegExp =
  /(-)?(?:([a-z]{2,6}):)?(?:"([^"]*)"|([^\s"]+|"))/gi

export const DASHBOARD_THREAD_QUERY_KEYS: DashboardThreadQueryKeys = {
  FROM: 'from',
  TO: 'to',
  CC: 'cc',
  BCC: 'bcc',
  LABEL: 'label',
  HAS: 'has',
  IS: 'is',
  IN: 'in',
  AFTER: 'after',
  BEFORE: 'before',
}

export const DASHBOARD_THREAD_QUERY_PEOPLE: readonly DashboardThreadPersonKey[] = [
  DASHBOARD_THREAD_QUERY_KEYS.FROM,
  DASHBOARD_THREAD_QUERY_KEYS.TO,
  DASHBOARD_THREAD_QUERY_KEYS.CC,
  DASHBOARD_THREAD_QUERY_KEYS.BCC,
]

export const DASHBOARD_THREAD_FIND_FIELD: string = 'find'

export const DASHBOARD_THREAD_QUERY_FILES: readonly string[] = [
  'attachment',
  'attachments',
  'file',
  'files',
]

export const DASHBOARD_THREAD_STATUSES: DashboardThreadStatuses = {
  READ: 'read',
  UNREAD: 'unread',
}

export const DASHBOARD_THREAD_QUERY_DAY: RegExp = /^\d{4}-\d{2}-\d{2}$/

export const DASHBOARD_THREAD_QUERY_LONG: string = `A search takes ${DASHBOARD_THREAD_QUERY_WORDS} words at most.`

export const DASHBOARD_THREAD_QUERY_HAS: string = 'In `q`, `has:` takes `attachment`.'

export const DASHBOARD_THREAD_QUERY_IS: string = 'In `q`, `is:` takes `read` or `unread`.'

export const DASHBOARD_THREAD_QUERY_IN: string =
  'In `q`, `in:` takes `inbox`, `archive`, `sent`, `spam` or `trash`.'

export const DASHBOARD_THREAD_QUERY_DATE: string =
  'In `q`, `after:` and `before:` take a day, such as `2026-12-01`.'

export const DASHBOARD_THREAD_LABEL_WHERE: string =
  'Name the inbox too, or give the id of the label. A label belongs to one inbox.'

export const DASHBOARD_THREAD_REPLY_MARK: RegExp =
  /^(?:(?:re|fwd?|aw|wg|antw|sv|vs|vb|tr|rv|enc|res|odp|pd|ynt|ilt|doorst|r|i)\s{0,3}(?:\[\d{1,4}\]|\(\d{1,4}\))?\s{0,3}[:\uFF1A]\s{0,9})+/i

export const DASHBOARD_THREAD_REPLIED: RegExp = /^re\s{0,3}:/i

export const DASHBOARD_THREAD_FORWARDED: RegExp = /^fwd?\s{0,3}:/i

export const DASHBOARD_THREAD_REPLY_PREFIX: string = 'Re: '

export const DASHBOARD_THREAD_FORWARD_PREFIX: string = 'Fwd: '

export const DASHBOARD_MESSAGE_ID: RegExp = /<[^<>\s]{1,300}>/g

export const DASHBOARD_THREAD_TOKEN: RegExp = new RegExp(
  `^<(${DASHBOARD_ID_PREFIXES.THREAD}_[A-Za-z0-9]{4,64})@`,
)

export const DASHBOARD_REPLY_TO_HEADER: string = 'reply-to'

export const DASHBOARD_TO_HEADER: string = 'to'

export const DASHBOARD_CC_HEADER: string = 'cc'

export const DASHBOARD_HEADER_BLOCK_MAX: number = 256 * KIB

export const DASHBOARD_HEADER_ADDRESSES_MAX: number = 100

export const DASHBOARD_HEADER_PEOPLE_CHARS: number = 5_000

export const DASHBOARD_HEADER_ANSWERS_MAX: number = 10

export const DASHBOARD_HEADER_ANSWERS_CHARS: number = 1_000

export const DASHBOARD_AUTO_SUBMITTED_HEADER: string = 'auto-submitted'

export const DASHBOARD_PRECEDENCE_HEADER: string = 'precedence'

export const DASHBOARD_AUTO_REPLIED: RegExp = /^auto-replied\b/i

export const DASHBOARD_AUTO_WRITTEN: RegExp = /^auto-(?:generated|notified)\b/i

export const DASHBOARD_PRECEDENCE_BULK: RegExp = /^(?:bulk|junk|auto[-_]reply)\b/i

export const DASHBOARD_INBOX_LEASE_MS: number = 2 * MINUTE_MS

export const DASHBOARD_INBOX_RETRY_MS: readonly number[] = [MINUTE_MS, 5 * MINUTE_MS]

export const DASHBOARD_INBOX_HEADERS_MS: number = 1_500

export const DASHBOARD_INBOX_HEADERS_LATER_MS: number = 10_000

export const DASHBOARD_INBOX_PER_TICK: number = 40

export const DASHBOARD_DRAFT_KIND_FIELD: string = 'kind'

export const DASHBOARD_DRAFT_EMAIL_FIELD: string = 'emailId'

export const DASHBOARD_TRASH_DAYS: number = 30

export const DASHBOARD_TRASH_MS: number = DASHBOARD_TRASH_DAYS * DAY_MS

export const DASHBOARD_TRASH_PER_TICK: number = 20

export const DASHBOARD_INBOX_EVENT_DOTS: RegExp = /\./g

export const DASHBOARD_INBOX_EVENT_JOIN: string = '_'

export const DASHBOARD_THREAD_TOPIC_TRIES: number = 20

export const DASHBOARD_THREAD_JOIN_TRIES: number = 3

export const DASHBOARD_INBOX_LANES: number = 4

export const DASHBOARD_INBOX_TICK_MS: number = 25_000

export const DASHBOARD_INBOX_FILES_ROOT: string = 'inboxes'

export const DASHBOARD_INBOX_STORED_JOIN: string = '_'

export const DASHBOARD_INBOX_DOWNLOAD_MS: number = 20_000

export const DASHBOARD_INBOX_LINKS_STEP_MS: number = 900_000

export const DASHBOARD_INBOX_NO_SHELF: string = ''

export const DASHBOARD_THREAD_ROWS_PER_STEP: number = 200

export const DASHBOARD_THREAD_REMOVED_PER_STEP: number = 50

export const DASHBOARD_THREAD_NEWEST: number = 100

export const DASHBOARD_THREAD_DRAFTS_MAX: number = 50

export const DASHBOARD_THREAD_DRAFTS_SHOWN: number = 10

export const DASHBOARD_DRAFTS_MANY: string = `A thread takes ${DASHBOARD_THREAD_DRAFTS_MAX} unsent drafts at most.`

export const DASHBOARD_LINK_HEAVY_FIELDS: readonly string[] = ['excerpt', 'find', 'references']

export const DASHBOARD_JOINED_FIELD: string = 'joinedAt'

export const DASHBOARD_FILED_FIELD: string = 'filed'

export const DASHBOARD_NOTES_MANY: string = `A thread takes ${DASHBOARD_NOTES_MAX} notes at most.`

export const DASHBOARD_NOTE_NOBODY: string = 'Someone'

export const DASHBOARD_THREAD_OWN_HEADERS: string =
  'The headers that keep an email in its thread are set for you.'

export const DASHBOARD_DRAFT_WHERE: string =
  'Give `inbox` for a new email, or `email` for one that answers or forwards another.'

export const DASHBOARD_DRAFT_EMPTY: string =
  'Give the draft something to keep: an address, a subject, a text, HTML or a file.'

export const DASHBOARD_REPLY_KEY: string = 'reply'

export const DASHBOARD_FORWARD_KEY: string = 'forward'

export const DASHBOARD_DRAFT_KEY: string = 'draft'

export const DASHBOARD_DRAFT_SEND_KEY: string = 'draft_send'

export const DASHBOARD_LETTER_KEY_JOIN: string = ':'

export const DASHBOARD_FORWARD_BANNER: string = '---------- Forwarded message ----------'

export const DASHBOARD_FORWARD_FRAME: RegExp =
  /<!doctype[^<>]{0,500}>|<title\b[^<>]{0,200}>[^<]{0,1000}<\/title>|<\/?(?:html|head|body|meta|base|title)\b[^<>]{0,500}>/gi

export const DASHBOARD_FORWARD_DROPPED: readonly string[] = [
  'applet',
  'audio',
  'base',
  'embed',
  'frame',
  'frameset',
  'iframe',
  'input',
  'link',
  'math',
  'meta',
  'noembed',
  'noframes',
  'noscript',
  'object',
  'plaintext',
  'script',
  'select',
  'style',
  'svg',
  'template',
  'textarea',
  'title',
  'video',
  'xmp',
]

export const DASHBOARD_FORWARD_UNWRAPPED: readonly string[] = [
  'body',
  'button',
  'fieldset',
  'form',
  'head',
  'html',
]

export const DASHBOARD_FORWARD_PICTURE: string = 'img'

export const DASHBOARD_FORWARD_DOCTYPE: RegExp = /<!doctype[^<>]{0,500}>/gi

export const DASHBOARD_FORWARD_STRAYS: RegExp =
  /position|transform|translate|scale|rotate|offset|inset|outline|shadow|filter|margin[^;]{0,200}[-(]|[&\\]|\/\*/i

export const DASHBOARD_FORWARD_RULE: RegExp = /^\s{0,20}([a-z][a-z-]{0,40})\s{0,20}:([^\\]*)$/i

export const DASHBOARD_FORWARD_STRAYING: RegExp =
  /^(?:position|transform|translate|scale|rotate|offset|inset|outline|box-shadow|filter)/i

export const DASHBOARD_FORWARD_MARGIN: RegExp = /^margin/i

export const DASHBOARD_FORWARD_BACKWARDS: RegExp = /[-(]/

export const DASHBOARD_FORWARD_RULE_NOTE: string = '/*'

export const DASHBOARD_FORWARD_LINES: Record<string, string> = {
  FROM: 'From',
  DATE: 'Date',
  SUBJECT: 'Subject',
  TO: 'To',
  CC: 'Cc',
}
