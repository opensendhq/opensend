import {
  DASHBOARD_LETTER_FILE_PROBLEMS,
  DASHBOARD_UNSUBSCRIBE_HEADERS,
} from '#api/constants/dashboard-letters'
import { DASHBOARD_PLATFORM_EVENTS } from '#api/constants/dashboard-platform'
import { DASHBOARD_EMAIL_STATUSES, DASHBOARD_PLATFORM_OUTCOMES } from '#api/constants/dashboard-sets'
import { PRODUCT_SLUG } from '#api/constants/product-config'
import type {
  OpenEmailCodes,
  OpenEmailDomainDetails,
  OpenEmailEvents,
  OpenEmailFailReasons,
  OpenEmailMethods,
  OpenEmailRecipientStatuses,
  OpenEmailSuppressionKinds,
} from '#api/types/interfaces/open-email'
import type { DashboardLetterFileProblem } from '#api/types/types/dashboard-letters'
import type {
  DashboardEmailStatus,
  DashboardPlatformOutcome,
} from '#api/types/types/dashboard-sets'

export const OPEN_EMAIL_NAME: string = 'OpenEmail'

export const OPEN_EMAIL_API_ORIGIN: string = 'https://api.open.email'

export const OPEN_EMAIL_KEY_PREFIX: string = 'oek_'

export const OPEN_EMAIL_LOG_SCOPE: string = 'dashboard-open-email'

export const OPEN_EMAIL_TIMEOUT_MS: number = 20_000

export const OPEN_EMAIL_PROBE_TIMEOUT_MS: number = 5_000

export const OPEN_EMAIL_FILES_TIMEOUT_MS: number = 60_000

export const OPEN_EMAIL_METHODS: OpenEmailMethods = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  PATCH: 'PATCH',
  DELETE: 'DELETE',
}

export const OPEN_EMAIL_JSON: string = 'application/json'

export const OPEN_EMAIL_BEARER: string = 'Bearer '

export const OPEN_EMAIL_DELIVERY_HEADER: string = 'x-delivery-id'

export const OPEN_EMAIL_IDEMPOTENCY_HEADER: string = 'idempotency-key'

export const OPEN_EMAIL_SIGNATURE_HEADER: string = 'x-openemail-signature'

export const OPEN_EMAIL_SIGNATURE_PREFIX: string = 'sha256='

export const OPEN_EMAIL_FRESH_SECONDS: number = 900

export const OPEN_EMAIL_OK_FROM: number = 200

export const OPEN_EMAIL_OK_UNDER: number = 300

export const OPEN_EMAIL_BUSY_STATUS: number = 429

export const OPEN_EMAIL_SERVER_FAULT_FROM: number = 500

export const OPEN_EMAIL_MISSING_STATUS: number = 404

export const OPEN_EMAIL_CONFLICT_STATUS: number = 409

export const OPEN_EMAIL_KEY_REFUSED_STATUSES: readonly number[] = [401, 403]

export const OPEN_EMAIL_FAILURE_MAX: number = 300

export const OPEN_EMAIL_RETRY_DEFAULT_SECONDS: number = 60

export const OPEN_EMAIL_RETRY_MAX_SECONDS: number = 3_600

export const OPEN_EMAIL_ACCOUNT_TYPE: string = 'account'

export const OPEN_EMAIL_HOLD_DISABLED: string = 'disabled'

export const OPEN_EMAIL_ACCOUNT_TTL_MS: number = 60_000

export const OPEN_EMAIL_LINK_MARK: string = 'openemail'

export const OPEN_EMAIL_HOOK_REFUSAL: string = 'events:'

export const OPEN_EMAIL_SECRET_PREFIX: string = 'oehook_'

export const OPEN_EMAIL_SENDER_LOCAL: string = `${PRODUCT_SLUG}-sender`

export const OPEN_EMAIL_SENDER_KEY: string = `${PRODUCT_SLUG}-sender:`

export const OPEN_EMAIL_SENDER_KEY_LENGTH: number = 48

export const OPEN_EMAIL_KEY_JOIN: string = '\n'

export const OPEN_EMAIL_CATCH_ALL: string = '*'

export const OPEN_EMAIL_DESTINATION_MAILBOX: string = 'mailbox'

export const OPEN_EMAIL_WEBHOOK_FORMAT: string = 'parsed'

export const OPEN_EMAIL_MX_HOST: string = 'smtp.open.email'

export const OPEN_EMAIL_MX_PURPOSE: string = 'mx'

export const OPEN_EMAIL_FOREIGN_MX_KIND: string = 'foreign_mx'

export const OPEN_EMAIL_FOREIGN_MX_DETAIL: string =
  'The mail of this domain goes to another mail service. Nothing was changed. To receive here, delete the MX records of that service where the DNS of the domain is run. To keep that service, add a subdomain that receives here, such as in.example.com. An inbox can then take the mail you forward to it.'

export const OPEN_EMAIL_RECEIVING_ON_DETAIL: string = `${OPEN_EMAIL_NAME} takes the mail of this domain now. Add the MX record to the DNS of the domain, and mail arrives here.`

export const OPEN_EMAIL_PAGE_LIMIT: string = '100'

export const OPEN_EMAIL_PAGES_MAX: number = 20

export const OPEN_EMAIL_SEND_QUERY: Record<string, string> = { save: 'false', bounce: 'false' }

export const OPEN_EMAIL_AUTO_GENERATED: string = 'auto-generated'

export const OPEN_EMAIL_DELIVERY_ID_MAX: number = 200

export const OPEN_EMAIL_DELIVERY_ID_SHAPE: RegExp = /^[\w.:-]+$/

export const OPEN_EMAIL_SOFT_WAITS_MS: readonly number[] = [500, 1_500]

export const OPEN_EMAIL_REFUSED_WAIT_MS: number = 30_000

export const OPEN_EMAIL_LEGS_KEPT: number = 5_000

export const OPEN_EMAIL_ARRIVAL_MAX_AGE_MS: number = 518_400_000

export const OPEN_EMAIL_HOOKS_FRESH_MS: number = 43_200_000

export const OPEN_EMAIL_OWNERSHIP_ID: string = 'txt-ownership'

export const OPEN_EMAIL_LEG: RegExp = /^([^#]+)#rcpt:([^@]*@[^#@]+)$/

export const OPEN_EMAIL_SPACES: RegExp = /\s+/

export const OPEN_EMAIL_VERDICT: RegExp = /^[a-z]+/

export const OPEN_EMAIL_LISTED_AT_ONCE: number = 500

export const OPEN_EMAIL_ENTRIES_LIMIT: string = '200'

export const OPEN_EMAIL_ENTRY_PAGES_MAX: number = 50

export const OPEN_EMAIL_IN_REPLY_TO: string = 'in-reply-to'

export const OPEN_EMAIL_REFERENCES: string = 'references'

export const OPEN_EMAIL_FILES_MAX_BYTES: number = 18_000_000

export const OPEN_EMAIL_HEADERS_MAX: number = 25

export const OPEN_EMAIL_HEADERS_RELAYED: number =
  OPEN_EMAIL_HEADERS_MAX - DASHBOARD_UNSUBSCRIBE_HEADERS.length

export const OPEN_EMAIL_HEADER_NAME: RegExp = /^[\x21-\x39\x3b-\x7e]+$/

export const OPEN_EMAIL_THREAD_ID_MAX: number = 512

export const OPEN_EMAIL_THREAD_IDS_MAX: number = 50

export const OPEN_EMAIL_KEPT_HEADERS: readonly string[] = [
  'bcc',
  'cc',
  'content-disposition',
  'content-id',
  'content-transfer-encoding',
  'content-type',
  'date',
  'from',
  'message-id',
  'mime-version',
  'reply-to',
  'subject',
  'to',
  'authentication-results',
  'x-openemail-authentication-results',
  'x-openemail-junk',
  'received',
  'return-path',
  'dkim-signature',
  'arc-seal',
  'arc-message-signature',
  'arc-authentication-results',
  'x-envelope-from',
  'x-envelope-to',
]

export const OPEN_EMAIL_ROOM_RESERVE_SHARE: number = 0.2

export const OPEN_EMAIL_DO_NOT_SEND: string = 'Do not send'

export const OPEN_EMAIL_LIST_SCOPE: string = 'account'

export const OPEN_EMAIL_LIST_DIRECTION: string = 'outbound'

export const OPEN_EMAIL_LIST_VERDICT: string = 'block'

export const OPEN_EMAIL_HARD_BOUNCE: string = 'hard_bounce'

export const OPEN_EMAIL_ID_JOIN: string = ':'

export const OPEN_EMAIL_CORRELATION_MS: number = 2_592_000_000

export const OPEN_EMAIL_CORRELATION_ROWS: number = 10

export const OPEN_EMAIL_EVENT_ID_PREFIX: string = 'oe:'

export const OPEN_EMAIL_SUPPRESSED_ID_SUFFIX: string = ':s'

export const OPEN_EMAIL_INBOUND_ID_PREFIX: string = 'oe-in:'

export const OPEN_EMAIL_MS_PER_SECOND: number = 1_000

export const OPEN_EMAIL_EVENTS: OpenEmailEvents = {
  EMAIL_SUBMITTED: 'email.submitted',
  EMAIL_RELAYED: 'email.relayed',
  EMAIL_FAILED: 'email.failed',
  EMAIL_BOUNCED: 'email.bounced',
  EMAIL_COMPLAINED: 'email.complained',
}

export const OPEN_EMAIL_RECIPIENT_STATUSES: OpenEmailRecipientStatuses = {
  DELIVERED: 'delivered',
  QUEUED: 'queued',
  FILTERED: 'filtered',
  FAILED: 'failed',
}

export const OPEN_EMAIL_FAIL_REASONS: OpenEmailFailReasons = {
  REJECTED: 'rejected',
  SUPPRESSED: 'suppressed',
  CONTENT_LOST: 'content_lost',
  EXPIRED: 'expired',
}

export const OPEN_EMAIL_SUPPRESSION_KINDS: OpenEmailSuppressionKinds = {
  MANUAL: 'manual',
  COMPLAINT: 'complaint',
  BOUNCE: 'bounce',
}

export const OPEN_EMAIL_CODES: OpenEmailCodes = {
  UNAUTHORIZED: 'unauthorized',
  VALIDATION_FAILED: 'validation_failed',
  RATE_LIMITED: 'rate_limited',
  SENDING_PAUSED: 'sending_paused',
  DOMAIN_NOT_VERIFIED: 'domain_not_verified',
  DOMAIN_HAS_ROUTES: 'domain_has_routes',
  DOMAIN_HAS_PATTERNS: 'domain_has_patterns',
  DOMAIN_IS_ALIAS_TARGET: 'domain_is_alias_target',
  DOMAIN_HAS_HOSTNAMES: 'domain_has_hostnames',
  ADDRESS_TAKEN: 'address_taken',
  PATTERN_EXISTS: 'pattern_exists',
  LIST_NAME_TAKEN: 'list_name_taken',
  NOT_FOUND: 'not_found',
  CATCH_ALL_TAKEN: 'catch_all_taken',
  SENDER_TAKEN: 'sender_taken',
  NO_SENDER: 'no_sender',
  NOT_ACCOUNT_KEY: 'not_account_key',
  KEY_SCOPED: 'key_scoped',
  ADDRESS_UNSAFE: 'address_unsafe',
  FILE_UNREACHED: 'file_unreached',
  FILES_TOO_LARGE: 'files_too_large',
  NOT_CLAIMED: 'not_claimed',
  MX_UNSEEN: 'mx_unseen',
  LIST_FULL: 'list_full',
  INVALID_PATTERN: 'invalid_pattern',
  RECIPIENT_NOT_PERMITTED: 'recipient_not_permitted',
  NOT_HELD: 'not_held',
  COMPLAINT_KEPT: 'complaint_kept',
}

export const OPEN_EMAIL_FILE_CODES: Record<DashboardLetterFileProblem, string> = {
  [DASHBOARD_LETTER_FILE_PROBLEMS.UNREACHED]: OPEN_EMAIL_CODES.FILE_UNREACHED,
  [DASHBOARD_LETTER_FILE_PROBLEMS.TOO_LARGE]: OPEN_EMAIL_CODES.FILES_TOO_LARGE,
}

export const OPEN_EMAIL_DOMAIN_KEPT_CODES: readonly string[] = [
  OPEN_EMAIL_CODES.DOMAIN_HAS_ROUTES,
  OPEN_EMAIL_CODES.DOMAIN_HAS_PATTERNS,
  OPEN_EMAIL_CODES.DOMAIN_IS_ALIAS_TARGET,
  OPEN_EMAIL_CODES.DOMAIN_HAS_HOSTNAMES,
]

export const OPEN_EMAIL_HELD_CODES: readonly string[] = [
  OPEN_EMAIL_CODES.RATE_LIMITED,
  OPEN_EMAIL_CODES.SENDING_PAUSED,
]

export const OPEN_EMAIL_TRANSIENT_CODES: readonly string[] = [
  'temporary_failure',
  'internal',
  'submission_record_unavailable',
  'prepared_submission_expired',
  'staging_missing',
  'superseded',
  'reaped',
]

export const OPEN_EMAIL_NOT_NOW: string = `${OPEN_EMAIL_NAME} could not take the email just now.`

export const OPEN_EMAIL_MAILBOX_FULL: string = 'The mailbox of that recipient is full.'

export const OPEN_EMAIL_REASONS: Record<string, string> = {
  [OPEN_EMAIL_CODES.UNAUTHORIZED]: `${OPEN_EMAIL_NAME} did not accept the API key of this server.`,
  [OPEN_EMAIL_CODES.RATE_LIMITED]: `The ${OPEN_EMAIL_NAME} account is at its sending limit for now.`,
  [OPEN_EMAIL_CODES.SENDING_PAUSED]: `${OPEN_EMAIL_NAME} holds the sending of this account for now.`,
  [OPEN_EMAIL_CODES.CATCH_ALL_TAKEN]: `This domain has a catch-all at ${OPEN_EMAIL_NAME} that leads somewhere else. Remove it there, or add a subdomain here.`,
  [OPEN_EMAIL_CODES.SENDER_TAKEN]: `The address this server sends through, ${OPEN_EMAIL_SENDER_LOCAL} at this domain, belongs to another mailbox at ${OPEN_EMAIL_NAME}. Free it there, or add a subdomain here.`,
  [OPEN_EMAIL_CODES.NO_SENDER]: `This domain has no mailbox to send from at ${OPEN_EMAIL_NAME} yet. Verify the domain first.`,
  [OPEN_EMAIL_CODES.NOT_ACCOUNT_KEY]: `The key is not an account API key of ${OPEN_EMAIL_NAME}. Make one there, under API keys: it starts with ${OPEN_EMAIL_KEY_PREFIX}.`,
  [OPEN_EMAIL_CODES.KEY_SCOPED]: `The key is limited to some domains or some rights at ${OPEN_EMAIL_NAME}. This server needs an account API key with no limits.`,
  [OPEN_EMAIL_CODES.ADDRESS_UNSAFE]: `The address of ${OPEN_EMAIL_NAME} in the settings of this server is not an https address, so the key is not sent to it.`,
  [OPEN_EMAIL_CODES.FILE_UNREACHED]: 'A file given by address could not be fetched.',
  [OPEN_EMAIL_CODES.FILES_TOO_LARGE]: 'The files given by address are larger than an email may carry.',
  [OPEN_EMAIL_CODES.NOT_CLAIMED]: `${OPEN_EMAIL_NAME} does not have this domain yet. Publish the ownership record and verify the domain first.`,
  [OPEN_EMAIL_CODES.MX_UNSEEN]:
    'The MX records of this domain could not be looked up just now. Receiving stays off until they can be, so that no mail is lost. Try again in a minute.',
  [OPEN_EMAIL_CODES.LIST_FULL]: `The do-not-send list of the ${OPEN_EMAIL_NAME} account is full.`,
  [OPEN_EMAIL_CODES.INVALID_PATTERN]: `${OPEN_EMAIL_NAME} does not take this address on a do-not-send list.`,
  [OPEN_EMAIL_CODES.NOT_HELD]: `${OPEN_EMAIL_NAME} keeps no schedule for this server, and this email could not be kept here until its time.`,
  [OPEN_EMAIL_CODES.COMPLAINT_KEPT]: `${OPEN_EMAIL_NAME} keeps an address that complained on its own list, and only ${OPEN_EMAIL_NAME} can lift it.`,
  temporary_failure: OPEN_EMAIL_NOT_NOW,
  internal: OPEN_EMAIL_NOT_NOW,
  submission_record_unavailable: OPEN_EMAIL_NOT_NOW,
  prepared_submission_expired: OPEN_EMAIL_NOT_NOW,
  staging_missing: OPEN_EMAIL_NOT_NOW,
  superseded: OPEN_EMAIL_NOT_NOW,
  reaped: OPEN_EMAIL_NOT_NOW,
  verification_unavailable: `${OPEN_EMAIL_NAME} could not look the records up just now.`,
  receiving_disabled: 'The mailbox of that recipient takes no mail.',
  receiving_paused: 'The mailbox of that recipient takes no mail for now.',
  over_quota: OPEN_EMAIL_MAILBOX_FULL,
  account_over_quota: OPEN_EMAIL_MAILBOX_FULL,
  store_metadata_full: OPEN_EMAIL_MAILBOX_FULL,
  mailbox_gone: `A mailbox this email needs at ${OPEN_EMAIL_NAME} is gone.`,
  reserved_header: `${OPEN_EMAIL_NAME} writes one of the headers of this email itself, so an email may not carry it.`,
  trace_header: `${OPEN_EMAIL_NAME} does not take a header that servers write on the way.`,
  too_many_headers: `${OPEN_EMAIL_NAME} takes 25 headers on an email at most.`,
  invalid_header_name: `${OPEN_EMAIL_NAME} does not take the name of one of the headers.`,
  invalid_content_type: `${OPEN_EMAIL_NAME} does not take the content type of one of the files.`,
  missing_filename: 'One of the files has no name.',
  invalid_base64: 'The content of one of the files is not Base64.',
  recipient_not_verified: `The ${OPEN_EMAIL_NAME} account is in its sandbox, so it sends only to verified recipients. Verify the address at ${OPEN_EMAIL_NAME}, or ask it for production access.`,
  [OPEN_EMAIL_CODES.RECIPIENT_NOT_PERMITTED]: `The address is on the do-not-send list of the ${OPEN_EMAIL_NAME} account.`,
  sender_not_owned: `${OPEN_EMAIL_NAME} does not let this server send from that address. It has a mailbox or a rule of its own there, or the domain has to be verified again.`,
  sender_not_local: `${OPEN_EMAIL_NAME} does not let this server send from that address. It has a mailbox or a rule of its own there, or the domain has to be verified again.`,
  sending_disabled: `${OPEN_EMAIL_NAME} has stopped the sending of this mailbox, its domain or its account.`,
  too_many_recipients: `The email names more recipients than the ${OPEN_EMAIL_NAME} account may give one message.`,
  delivery_id_reused: `${OPEN_EMAIL_NAME} has taken this idempotency key for another email.`,
  attachments_too_large: `The email is larger than ${OPEN_EMAIL_NAME} takes.`,
  too_large: `The email is larger than ${OPEN_EMAIL_NAME} takes.`,
  mailbox_limit_reached: `The ${OPEN_EMAIL_NAME} account has no room for another mailbox, and each domain here needs one to send from.`,
  domain_limit_reached: `The ${OPEN_EMAIL_NAME} account holds as many domains as it may.`,
  domain_blocked: `${OPEN_EMAIL_NAME} does not take this domain.`,
  domain_claimed_elsewhere: `Another ${OPEN_EMAIL_NAME} account holds this domain.`,
  domain_unavailable: `${OPEN_EMAIL_NAME} cannot give this domain to this account.`,
  domain_transition_in_progress: `${OPEN_EMAIL_NAME} is still settling a change of this domain. Try again in a minute.`,
}

export const OPEN_EMAIL_DETAIL_JOIN: string = ' '

export const OPEN_EMAIL_DOMAIN_DETAILS: OpenEmailDomainDetails = {
  ownership: `Publish the ownership record, then verify: ${OPEN_EMAIL_NAME} takes the domain once it sees it.`,
  sending: `${OPEN_EMAIL_NAME} has the domain. Publish the other records, keep the ownership record until sending is on, and verify.`,
  sandbox: `The ${OPEN_EMAIL_NAME} account is in its sandbox: it sends only to verified recipients until ${OPEN_EMAIL_NAME} grants it production access.`,
  disabled: `${OPEN_EMAIL_NAME} has stopped the sending of this domain.`,
  paused: `${OPEN_EMAIL_NAME} holds the sending of this domain for now.`,
  unheard: `${OPEN_EMAIL_NAME} did not take the address of this server for its webhooks, so it reports neither what becomes of an email nor the mail that arrives. Give the server a public https address, then verify again.`,
  crowded: `${OPEN_EMAIL_NAME} lets this account make no more mailboxes for now, and this domain needs one to send from. Verify again later.`,
  onlyReceives: `This domain only receives at ${OPEN_EMAIL_NAME}. Turn sending on for it there, then verify.`,
}

export const OPEN_EMAIL_SUBMITTED_STATUSES: Record<string, string> = {
  [OPEN_EMAIL_RECIPIENT_STATUSES.QUEUED]: DASHBOARD_PLATFORM_EVENTS.EMAIL_SENT,
  [OPEN_EMAIL_RECIPIENT_STATUSES.DELIVERED]: DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERED,
  [OPEN_EMAIL_RECIPIENT_STATUSES.FILTERED]: DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERED,
  [OPEN_EMAIL_RECIPIENT_STATUSES.FAILED]: DASHBOARD_PLATFORM_EVENTS.EMAIL_FAILED,
}

export const OPEN_EMAIL_FAILED_TYPES: Record<string, string> = {
  [OPEN_EMAIL_FAIL_REASONS.REJECTED]: DASHBOARD_PLATFORM_EVENTS.EMAIL_BOUNCED,
  [OPEN_EMAIL_FAIL_REASONS.SUPPRESSED]: DASHBOARD_PLATFORM_EVENTS.EMAIL_SUPPRESSED,
  [OPEN_EMAIL_FAIL_REASONS.CONTENT_LOST]: DASHBOARD_PLATFORM_EVENTS.EMAIL_FAILED,
  [OPEN_EMAIL_FAIL_REASONS.EXPIRED]: DASHBOARD_PLATFORM_EVENTS.EMAIL_FAILED,
}

export const OPEN_EMAIL_FAILED_DETAILS: Record<string, string> = {
  [OPEN_EMAIL_FAIL_REASONS.SUPPRESSED]: `${OPEN_EMAIL_NAME} did not send it: the address is on a do-not-send list.`,
  [OPEN_EMAIL_FAIL_REASONS.CONTENT_LOST]: `${OPEN_EMAIL_NAME} lost the message before it could send it.`,
  [OPEN_EMAIL_FAIL_REASONS.EXPIRED]: `${OPEN_EMAIL_NAME} gave up after trying for days.`,
}

export const OPEN_EMAIL_SUBMITTED_FAILED_DETAIL: string = `${OPEN_EMAIL_NAME} refused this recipient when the email was handed over.`

export const OPEN_EMAIL_SENT_STATUSES: Record<string, DashboardEmailStatus> = {
  [OPEN_EMAIL_RECIPIENT_STATUSES.QUEUED]: DASHBOARD_EMAIL_STATUSES.QUEUED,
  [OPEN_EMAIL_RECIPIENT_STATUSES.DELIVERED]: DASHBOARD_EMAIL_STATUSES.DELIVERED,
  [OPEN_EMAIL_RECIPIENT_STATUSES.FILTERED]: DASHBOARD_EMAIL_STATUSES.DELIVERED,
}

export const OPEN_EMAIL_OUTCOME_RANK: Record<DashboardPlatformOutcome, number> = {
  [DASHBOARD_PLATFORM_OUTCOMES.IGNORED]: 0,
  [DASHBOARD_PLATFORM_OUTCOMES.DUPLICATE]: 1,
  [DASHBOARD_PLATFORM_OUTCOMES.ACCEPTED]: 2,
  [DASHBOARD_PLATFORM_OUTCOMES.TOO_LARGE]: 3,
  [DASHBOARD_PLATFORM_OUTCOMES.UNVERIFIED]: 4,
  [DASHBOARD_PLATFORM_OUTCOMES.UNAVAILABLE]: 5,
}
