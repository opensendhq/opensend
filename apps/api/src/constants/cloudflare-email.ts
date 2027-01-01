import {
  CLOUDFLARE_EMAIL_NAME,
  CLOUDFLARE_EMAIL_PERMISSIONS,
  CLOUDFLARE_NAME,
  CLOUDFLARE_QUEUES_NAME,
} from '#api/constants/cloudflare-names'
import { DASHBOARD_LETTER_FILE_PROBLEMS } from '#api/constants/dashboard-letters'
import { DASHBOARD_PLATFORM_EVENTS } from '#api/constants/dashboard-platform'
import { DASHBOARD_SUPPRESSION_REASONS } from '#api/constants/dashboard-sets'
import { MIB } from '#api/constants/images'
import type {
  CloudflareEmailCodes,
  CloudflareEmailDnsStatuses,
  CloudflareEmailDomainDetails,
  CloudflareEmailEvents,
  CloudflareEmailListedOutcomes,
  CloudflareEmailMarkNames,
  CloudflareEmailMarks,
  CloudflareEmailMethods,
  CloudflareEmailReceivings,
  CloudflareEmailReceivingState,
  CloudflareEmailReputations,
  CloudflareEmailSendingState,
  CloudflareEmailSuppressionReasons,
} from '#api/types/interfaces/cloudflare-email'
import type { DashboardLetterFileProblem } from '#api/types/types/dashboard-letters'
import type { DashboardSuppressionReason } from '#api/types/types/dashboard-sets'

export const CLOUDFLARE_EMAIL_LOG_SCOPE: string = 'dashboard-cloudflare-email'

export const CLOUDFLARE_EMAIL_LINK_MARK: string = 'cloudflare'

export const CLOUDFLARE_EMAIL_METHODS: CloudflareEmailMethods = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  PATCH: 'PATCH',
  DELETE: 'DELETE',
}

export const CLOUDFLARE_EMAIL_JSON: string = 'application/json'

export const CLOUDFLARE_EMAIL_BEARER: string = 'Bearer '

export const CLOUDFLARE_EMAIL_TIMEOUT_MS: number = 20_000

export const CLOUDFLARE_EMAIL_SEND_TIMEOUT_MS: number = 60_000

export const CLOUDFLARE_EMAIL_SEND_CHARS_PER_MS: number = 200

export const CLOUDFLARE_EMAIL_PROBE_TIMEOUT_MS: number = 8_000

export const CLOUDFLARE_EMAIL_PROBED_ACCOUNTS: number = 5

export const CLOUDFLARE_EMAIL_ZONES_PAGE: string = '50'

export const CLOUDFLARE_EMAIL_ZONE_LABELS: number = 10

export const CLOUDFLARE_EMAIL_ACCOUNT_FILTER: string = 'account.id'

export const CLOUDFLARE_EMAIL_BUSY_STATUS: number = 429

export const CLOUDFLARE_EMAIL_MISSING_STATUS: number = 404

export const CLOUDFLARE_EMAIL_UNAUTHORIZED_STATUS: number = 401

export const CLOUDFLARE_EMAIL_FORBIDDEN_STATUS: number = 403

export const CLOUDFLARE_EMAIL_SERVER_FAULT_FROM: number = 500

export const CLOUDFLARE_EMAIL_UNKNOWN_STATUSES: readonly number[] = [504, 520, 524]

export const CLOUDFLARE_EMAIL_FAILURE_MAX: number = 300

export const CLOUDFLARE_EMAIL_RETRY_DEFAULT_SECONDS: number = 60

export const CLOUDFLARE_EMAIL_RETRY_MAX_SECONDS: number = 3_600

export const CLOUDFLARE_REQUESTS_MAX: number = 1_200

export const CLOUDFLARE_REQUESTS_WAITING_MAX: number = 900

export const CLOUDFLARE_REQUESTS_ASKED_MAX: number = 1_150

export const CLOUDFLARE_REQUESTS_OWN_MAX: number = 1_190

export const CLOUDFLARE_REQUESTS_WINDOW_MS: number = 300_000

export const CLOUDFLARE_REQUESTS_SLICES: number = 30

export const CLOUDFLARE_EMAIL_CODES: CloudflareEmailCodes = {
  TOKEN_REFUSED: 'token_refused',
  GLOBAL_KEY: 'global_key',
  PLACE_REFUSED: 'place_refused',
  NOT_ALLOWED: 'not_allowed',
  ADDRESS_UNSAFE: 'address_unsafe',
  NO_ANSWER: 'no_answer',
  NO_ZONE: 'no_zone',
  NO_ZONES: 'no_zones',
  ZONE_WAITING: 'zone_waiting',
  NO_SENDER: 'no_sender',
  NOT_HELD: 'not_held',
  NOT_BULK: 'not_bulk',
  THROTTLED: 'throttled',
  REQUESTS: 'requests',
  MISWRITTEN: 'miswritten',
  FILE_UNREACHED: 'file_unreached',
  FILES_TOO_LARGE: 'files_too_large',
  NOT_PUBLIC: 'not_public',
  ADDRESS_ROUTED: 'address_routed',
  ADDRESS_HELD: 'address_held',
  ADDRESS_LONG: 'address_long',
  RELAY_SPREADING: 'relay_spreading',
  EVENTS_TAKEN: 'events_taken',
  OTHER_ACCOUNT: 'other_account',
}

export const CLOUDFLARE_EMAIL_TOKEN_CODES: readonly string[] = [
  CLOUDFLARE_EMAIL_CODES.TOKEN_REFUSED,
  CLOUDFLARE_EMAIL_CODES.GLOBAL_KEY,
]

export const CLOUDFLARE_EMAIL_SHUT_CODES: readonly string[] = [
  ...CLOUDFLARE_EMAIL_TOKEN_CODES,
  CLOUDFLARE_EMAIL_CODES.PLACE_REFUSED,
  CLOUDFLARE_EMAIL_CODES.NOT_ALLOWED,
]

export const CLOUDFLARE_EMAIL_CODE_JOIN: string = '|'

export const CLOUDFLARE_EMAIL_LIST_JOIN: string = ', '

export const CLOUDFLARE_EMAIL_VERIFIED_ONLY: string = `The ${CLOUDFLARE_NAME} account sends only to addresses verified there, as every account on the Workers Free plan does. Move it to Workers Paid to send to anyone.`

export const cloudflareEmailTokenRefused = (permission: string): string =>
  `${CLOUDFLARE_NAME} did not accept the API token. Check that it is whole, still active there and holds ${permission}.`

export const CLOUDFLARE_EMAIL_TOKEN_REFUSALS: readonly string[] = ['6003', '9106']

export const CLOUDFLARE_GLOBAL_KEY: RegExp = /^(?:cfk_.+|[0-9a-f]{37,45})$/

export const CLOUDFLARE_EMAIL_PLACE: RegExp = /from location:? ([0-9a-f.:]{3,45})/i

export const cloudflareEmailPlaceRefused = (address: string): string =>
  `The API token may not be used from ${address}, the address ${CLOUDFLARE_NAME} sees this server at. Allow that address in the token there, or take the filter for addresses off it.`

export const CLOUDFLARE_EMAIL_RULE_ADDRESS_MAX: number = 90

export const CLOUDFLARE_EMAIL_REASONS: Record<string, string> = {
  [CLOUDFLARE_EMAIL_CODES.TOKEN_REFUSED]: cloudflareEmailTokenRefused(
    CLOUDFLARE_EMAIL_PERMISSIONS.ZONE,
  ),
  [CLOUDFLARE_EMAIL_CODES.GLOBAL_KEY]: `This is the Global API Key of ${CLOUDFLARE_NAME}, which opens everything there. Make an API token instead, and enter that.`,
  [CLOUDFLARE_EMAIL_CODES.ADDRESS_UNSAFE]: `The address of ${CLOUDFLARE_NAME} in the settings of this server is not an https address, so the token is not sent to it.`,
  [CLOUDFLARE_EMAIL_CODES.NO_ANSWER]: `${CLOUDFLARE_NAME} did not say in time whether it took the email.`,
  [CLOUDFLARE_EMAIL_CODES.NO_ZONE]: `No zone of the ${CLOUDFLARE_NAME} account holds this domain. Add the domain to ${CLOUDFLARE_NAME} first, and let the token of this server read its zone.`,
  [CLOUDFLARE_EMAIL_CODES.NO_ZONES]: `The API token sees no domain at ${CLOUDFLARE_NAME}. Add the domain you send from to that account, and give the token its zone.`,
  [CLOUDFLARE_EMAIL_CODES.ZONE_WAITING]: `${CLOUDFLARE_NAME} does not run the DNS of this domain yet. Point the nameservers of the domain at ${CLOUDFLARE_NAME}, and add it here once its zone is active.`,
  [CLOUDFLARE_EMAIL_CODES.NO_SENDER]: `This domain is not set up for sending at ${CLOUDFLARE_NAME} yet. Verify the domain first.`,
  [CLOUDFLARE_EMAIL_CODES.NOT_HELD]: `${CLOUDFLARE_NAME} keeps no schedule for this server, and this email could not be kept here until its time.`,
  [CLOUDFLARE_EMAIL_CODES.NOT_BULK]: `${CLOUDFLARE_EMAIL_NAME} carries transactional email only, so a broadcast or another marketing email cannot leave through it.`,
  [CLOUDFLARE_EMAIL_CODES.THROTTLED]: `The ${CLOUDFLARE_NAME} account is at its sending limit for now.`,
  [CLOUDFLARE_EMAIL_CODES.REQUESTS]: `${CLOUDFLARE_NAME} takes ${CLOUDFLARE_REQUESTS_MAX.toLocaleString('en')} requests in five minutes, and each email is one.`,
  [CLOUDFLARE_EMAIL_CODES.FILE_UNREACHED]: 'A file given by address could not be fetched.',
  [CLOUDFLARE_EMAIL_CODES.FILES_TOO_LARGE]: 'The files given by address are larger than an email may carry.',
  [CLOUDFLARE_EMAIL_CODES.NOT_PUBLIC]: `The address of this server is not a public https address, so ${CLOUDFLARE_NAME} cannot reach it.`,
  [CLOUDFLARE_EMAIL_CODES.ADDRESS_ROUTED]: `${CLOUDFLARE_NAME} already leads the mail of this address somewhere else. Remove that routing rule there first.`,
  [CLOUDFLARE_EMAIL_CODES.ADDRESS_HELD]: `A routing rule at ${CLOUDFLARE_NAME} that is switched off holds this address. Delete that rule there first.`,
  [CLOUDFLARE_EMAIL_CODES.ADDRESS_LONG]: `${CLOUDFLARE_NAME} takes an address of at most ${CLOUDFLARE_EMAIL_RULE_ADDRESS_MAX} characters in a routing rule, and this one has more. Use a shorter address, or one at a shorter domain.`,
  [CLOUDFLARE_EMAIL_CODES.OTHER_ACCOUNT]: `The API token belongs to another ${CLOUDFLARE_NAME} account than the domains of this server, or does not see their zones. Use a token of the account that holds them, or remove those domains here first.`,
  [CLOUDFLARE_EMAIL_CODES.RELAY_SPREADING]: `${CLOUDFLARE_NAME} is still spreading the Worker that hands mail to this server. Try again in a minute.`,
}

export const CLOUDFLARE_EMAIL_CLOSED_REASONS: Record<string, string> = {
  '10105': `The ${CLOUDFLARE_NAME} account may not send email yet. Turn Email Sending on there: it needs the Workers Paid plan.`,
  '10203': `${CLOUDFLARE_NAME} has stopped the sending of this domain or its account.`,
  '10204': `${CLOUDFLARE_NAME} does not let this server send from that address: its domain is not set up for sending there. Verify the domain here again.`,
  '10207': `${CLOUDFLARE_NAME} has suspended the sending of this account. Its dashboard says why.`,
  '10208': CLOUDFLARE_EMAIL_VERIFIED_ONLY,
}

export const CLOUDFLARE_EMAIL_WORD: RegExp = /\bemail\.sending\.error\.([a-z_.]*[a-z_])/

export const CLOUDFLARE_EMAIL_WORD_CODES: Record<string, string> = {
  throttled: '10004',
  invalid_request_schema: CLOUDFLARE_EMAIL_CODES.MISWRITTEN,
  'authentication.not_entitled': '10105',
  'email.too_big': '10200',
  'email.invalid': CLOUDFLARE_EMAIL_CODES.MISWRITTEN,
  'email.sending_disabled': '10203',
  'email.sender_not_configured': '10204',
  'email.recipient_suppressed': '10205',
  'email.sending_not_ready': '10206',
  'email.account_suspended': '10207',
  'email.recipient_plan_restricted': '10208',
}

export const CLOUDFLARE_EMAIL_LISTED_CODE: string = '10205'

export const CLOUDFLARE_EMAIL_LISTED_REASON: string = `An address of this email is on the suppression list of the ${CLOUDFLARE_NAME} account, so nothing was sent.`

export const cloudflareEmailLeftOut = (addresses: string): string =>
  `Left out, because they are on the suppression list of the ${CLOUDFLARE_NAME} account: ${addresses}.`

export const CLOUDFLARE_EMAIL_SEND_REASONS: Record<string, string> = {
  ...CLOUDFLARE_EMAIL_CLOSED_REASONS,
  [CLOUDFLARE_EMAIL_CODES.MISWRITTEN]: `${CLOUDFLARE_NAME} does not take this email as it is written. Check its addresses, its headers and its files.`,
  '10004': `The ${CLOUDFLARE_NAME} account is at its sending limit for now.`,
  '10200': `The email is larger than ${CLOUDFLARE_NAME} takes: 25 MB at most, with its files.`,
  [CLOUDFLARE_EMAIL_LISTED_CODE]: CLOUDFLARE_EMAIL_LISTED_REASON,
  '10206': `${CLOUDFLARE_NAME} is still setting up the sending of this domain.`,
}

export const CLOUDFLARE_EMAIL_STANDING_CODES: readonly string[] = [
  ...CLOUDFLARE_EMAIL_SHUT_CODES,
  '10105',
  '10203',
  '10204',
  '10207',
]

export const CLOUDFLARE_EMAIL_THROTTLED_CODE: string = '10004'

export const CLOUDFLARE_EMAIL_NOT_READY_CODE: string = '10206'

export const cloudflareEmailEventsTaken = (name: string): string =>
  `Another subscription at ${CLOUDFLARE_NAME}, ${name}, already takes the reports about this domain, and ${CLOUDFLARE_NAME} allows one. If an earlier server made it, delete it there under ${CLOUDFLARE_QUEUES_NAME}, then check the domain again.`

export const CLOUDFLARE_EMAIL_TAKEN_STATUS: number = 405

export const CLOUDFLARE_EMAIL_FOREIGN_MX_CODE: string = '2008'

export const CLOUDFLARE_EMAIL_WORKER_MISSING_CODE: string = '2016'

export const CLOUDFLARE_EMAIL_RULE_HELD_CODE: string = '2014'

export const CLOUDFLARE_EMAIL_LOST_CODES: readonly string[] = [
  CLOUDFLARE_EMAIL_CODES.NO_ZONE,
  CLOUDFLARE_EMAIL_CODES.ZONE_WAITING,
]

export const CLOUDFLARE_EMAIL_FILE_CODES: Record<DashboardLetterFileProblem, string> = {
  [DASHBOARD_LETTER_FILE_PROBLEMS.UNREACHED]: CLOUDFLARE_EMAIL_CODES.FILE_UNREACHED,
  [DASHBOARD_LETTER_FILE_PROBLEMS.TOO_LARGE]: CLOUDFLARE_EMAIL_CODES.FILES_TOO_LARGE,
}

export const CLOUDFLARE_EMAIL_FILES_MAX_BYTES: number = 19_660_800

export const CLOUDFLARE_EMAIL_FILE_TYPE: string = 'application/octet-stream'

export const CLOUDFLARE_EMAIL_ATTACHMENT: string = 'attachment'

export const CLOUDFLARE_EMAIL_INLINE: string = 'inline'

export const CLOUDFLARE_EMAIL_LANES: number = 5

export const CLOUDFLARE_EMAIL_HEADERS: readonly string[] = [
  'in-reply-to',
  'references',
  'thread-index',
  'thread-topic',
  'list-unsubscribe',
  'list-unsubscribe-post',
  'list-id',
  'list-archive',
  'list-help',
  'list-owner',
  'list-post',
  'list-subscribe',
  'precedence',
  'auto-submitted',
  'content-language',
  'keywords',
  'comments',
  'importance',
  'priority',
  'sensitivity',
  'organization',
  'require-recipient-valid-since',
  'expires',
  'reply-by',
  'archived-at',
  'otp-token',
]

export const CLOUDFLARE_EMAIL_HEADER_WORDS: ReadonlyMap<string, readonly string[]> = new Map([
  ['precedence', ['bulk', 'list', 'junk']],
  ['importance', ['high', 'normal', 'low']],
  ['priority', ['normal', 'non-urgent', 'urgent']],
  ['sensitivity', ['personal', 'private', 'company-confidential']],
])

export const CLOUDFLARE_EMAIL_HEADER_FORMS: ReadonlyMap<string, RegExp> = new Map([
  ['list-unsubscribe-post', /^List-Unsubscribe=One-Click$/],
  ['auto-submitted', /^(?!auto-notified\b)|;\s*owner-(?:email|token)\s*=/i],
  ['otp-token', /;\s*origin="https:\/\/[a-z\d.-]+(?::\d{1,5})?"$/],
])

export const CLOUDFLARE_EMAIL_DATED_HEADERS: readonly string[] = [
  'expires',
  'reply-by',
  'require-recipient-valid-since',
]

export const CLOUDFLARE_EMAIL_DATED: RegExp =
  /\d{1,2} +[A-Za-z]{3} +\d{4} +\d{2}:\d{2}(?::\d{2})? +(?:[+-]\d{4}|[A-Z]{1,5})$/

export const CLOUDFLARE_EMAIL_HEADERS_MAX: number = 20

export const CLOUDFLARE_EMAIL_HEADERS_BYTES: number = 15_000

export const CLOUDFLARE_EMAIL_AUTO_HEADERS: Record<string, string> = {
  'Auto-Submitted': 'auto-generated',
}

export const CLOUDFLARE_EMAIL_REFERENCES: string = 'references'

export const CLOUDFLARE_EMAIL_HEADER_MAX_BYTES: number = 2_048

export const CLOUDFLARE_EMAIL_OPEN_LINK: RegExp = /<http:\/\//i

export const CLOUDFLARE_EMAIL_SAFE_LINK: RegExp = /<https:\/\//i

export const CLOUDFLARE_EMAIL_LINKED: RegExp = /<(?:https:\/\/|mailto:)/i

export const CLOUDFLARE_EMAIL_REMEMBERED: number = 500

export const cloudflareEmailHeaderRefused = (name: string): string =>
  `${CLOUDFLARE_NAME} does not take the header ${name} on an email. A header of your own has to start with X-.`

export const cloudflareEmailNotAllowed = (permissions: readonly string[]): string =>
  permissions.length === 1
    ? `The API token lacks a permission at ${CLOUDFLARE_NAME}: ${permissions[0]}.`
    : `The API token lacks permissions at ${CLOUDFLARE_NAME}: ${permissions.join(CLOUDFLARE_EMAIL_LIST_JOIN)}.`

export const cloudflareEmailAnswered = (message: string): string =>
  `${CLOUDFLARE_NAME} answered: ${message}`

export const CLOUDFLARE_EMAIL_ZONE_ACTIVE: string = 'active'

export const CLOUDFLARE_EMAIL_ZONE_TTL_MS: number = 600_000

export const CLOUDFLARE_EMAIL_RECEIVINGS: CloudflareEmailReceivings = {
  ALL: 'all',
  LISTED: 'listed',
}

export const CLOUDFLARE_EMAIL_MARK_NAMES: CloudflareEmailMarkNames = {
  MADE: 'made',
  HEARD: 'heard',
  ROUTED: 'routed',
}

export const CLOUDFLARE_EMAIL_NO_MARKS: CloudflareEmailMarks = {
  made: false,
  heard: false,
  receiving: null,
  routed: false,
}

export const CLOUDFLARE_EMAIL_MARKS_BARE: string = 'linked'

export const CLOUDFLARE_EMAIL_PLACE_JOIN: string = ':'

export const CLOUDFLARE_EMAIL_MARK_JOIN: string = '+'

export const CLOUDFLARE_EMAIL_KEY_JOIN: string = '\n'

export const CLOUDFLARE_EMAIL_DOT: string = '.'

export const CLOUDFLARE_EMAIL_DNS_STATUSES: CloudflareEmailDnsStatuses = {
  READY: 'ready',
  UNCONFIGURED: 'unconfigured',
  UNLOCKED: 'unlocked',
  MISCONFIGURED: 'misconfigured',
}

export const CLOUDFLARE_EMAIL_DNS_SETTLED: readonly string[] = [
  CLOUDFLARE_EMAIL_DNS_STATUSES.READY,
  CLOUDFLARE_EMAIL_DNS_STATUSES.UNLOCKED,
]

export const CLOUDFLARE_EMAIL_REPUTATIONS: CloudflareEmailReputations = {
  HEALTHY: 'healthy',
  WARNING: 'warning',
  AT_RISK: 'at_risk',
  SUSPENDED: 'suspended',
}

export const CLOUDFLARE_EMAIL_VERIFIED_MODE: string = 'verified_only'

export const CLOUDFLARE_EMAIL_DETAIL_JOIN: string = ' '

export const CLOUDFLARE_EMAIL_DOMAIN_DETAILS: CloudflareEmailDomainDetails = {
  waiting: `${CLOUDFLARE_NAME} writes the sending records of this domain itself, and they are not all in place yet. Verify again in a minute.`,
  verifiedOnly: CLOUDFLARE_EMAIL_VERIFIED_ONLY,
  suspended: `${CLOUDFLARE_NAME} has suspended the sending of this account. Its dashboard says why.`,
  unheard: `${CLOUDFLARE_NAME} reports nothing to this server yet, so what becomes of an email is not known here.`,
  listed: `On a subdomain ${CLOUDFLARE_NAME} hands over only the mail of addresses that have an inbox here.`,
  shared: `${CLOUDFLARE_NAME} holds a catch-all rule of your own for this domain, so only the mail of addresses that have an inbox here comes here. To take the mail of every address, set that rule to Drop there, then set up receiving again here.`,
  gone: `This domain is no longer set up for sending at ${CLOUDFLARE_NAME}. Check it again here to set it up once more.`,
  stops: `As this domain is set at ${CLOUDFLARE_NAME}, one recipient on the suppression list stops the whole email. Turn on "Drop suppressed recipients" for it there, and the others still get it.`,
  refuses: `This domain has the DMARC record ${CLOUDFLARE_NAME} writes, which asks receivers to refuse mail that fails its checks. If another service also sends from this domain, change that record to p=none there until its mail passes them.`,
  ownSpf: `This domain has an SPF record of its own, which ${CLOUDFLARE_NAME} leaves as it is. Mail arrives here without a change to it. ${CLOUDFLARE_NAME} asks for include:_spf.mx.cloudflare.net in it once a rule there forwards mail.`,
  elsewhere:
    'The MX records of this domain lead to another mail service, so its mail does not come here. If you changed them just now, the old ones can still be answered for a while.',
  routingOff: `Email Routing is switched off for this domain at ${CLOUDFLARE_NAME}, so its mail does not come here. Set up receiving again.`,
  zoneOff: `Email Routing was switched off for the main domain at ${CLOUDFLARE_NAME}, which can stop the mail of this subdomain too. Switch it on again there.`,
  missing: `MX records that ${CLOUDFLARE_NAME} needs for this domain are missing, so its mail does not come here. Set up receiving again.`,
  unled: `The catch-all rule of this domain at ${CLOUDFLARE_NAME} no longer leads to this server, so its mail does not come here. Set up receiving again.`,
}

export const cloudflareEmailRoutingUnready = (status: string): string =>
  `${CLOUDFLARE_NAME} does not call the Email Routing of this domain ready: ${status}. Its settings there say what is missing.`

export const cloudflareEmailOtherRelay = (name: string): string =>
  `The catch-all rule of this domain leads to ${name}, the Worker of another server, so only the mail of addresses that have an inbox here comes here. If that server is gone, set the rule to Drop at ${CLOUDFLARE_NAME}, then set up receiving again here.`

export const CLOUDFLARE_EMAIL_DNS_PROBLEMS: Record<string, string> = {
  'mx.foreign': `other MX records stand where ${CLOUDFLARE_NAME} takes bounces. Delete them, then verify again.`,
  'spf.foreign': `another SPF record stands where ${CLOUDFLARE_NAME} writes its own. Delete it, then verify again.`,
  'spf.multiple': 'there is more than one SPF record. Keep one, then verify again.',
  'dkim.conflict': `there is more than one DKIM record. Keep the one of ${CLOUDFLARE_NAME}, then verify again.`,
  'dmarc.multiple': 'there is more than one DMARC record. Keep one, then verify again.',
  'dmarc.incompatible': `the DMARC policy does not fit how ${CLOUDFLARE_NAME} signs for this domain. Change it at ${CLOUDFLARE_NAME}, then verify again.`,
  'domainkey.delegated': `this name is handed to another DNS host, so nobody can see the DKIM record of ${CLOUDFLARE_NAME}. Remove that delegation, then verify again.`,
  'sending_subdomain.conflict': `another sending domain at ${CLOUDFLARE_NAME} already covers this one.`,
}

export const cloudflareEmailDnsProblem = (name: string, problem: string): string =>
  `At ${name}: ${problem}`

export const CLOUDFLARE_EMAIL_SENDING_RECORD_ID: string = 'sending'

export const CLOUDFLARE_EMAIL_RECEIVING_RECORD_ID: string = 'receiving'

export const CLOUDFLARE_EMAIL_RECORD_JOIN: string = '-'

export const CLOUDFLARE_EMAIL_SENDING_UNSEEN: CloudflareEmailSendingState = {
  settled: false,
  records: [],
  problems: [],
  refuses: false,
}

export const CLOUDFLARE_EMAIL_POLICY_LABEL: string = '_dmarc'

export const CLOUDFLARE_EMAIL_POLICY_START: RegExp = /^v=DMARC1(?:\s|;|$)/i

export const CLOUDFLARE_EMAIL_POLICY_WRITTEN: RegExp = /^v=DMARC1;\s*p=reject;?$/i

export const CLOUDFLARE_EMAIL_POLICY_NEW_MS: number = 3_600_000

export const CLOUDFLARE_EMAIL_RECEIVING_UNSEEN: CloudflareEmailReceivingState = {
  receiving: null,
  routed: false,
  records: [],
  details: [],
}

export const CLOUDFLARE_EMAIL_ADDING_MS: number = 600_000

export const CLOUDFLARE_EMAIL_ADDRESS_NEW_MS: number = 300_000

export const CLOUDFLARE_EMAIL_NAME_TAKEN_KIND: string = 'name_taken'

export const CLOUDFLARE_EMAIL_MX_PURPOSE: string = 'mx'

export const CLOUDFLARE_EMAIL_SPF_PURPOSE: string = 'spf'

export const CLOUDFLARE_EMAIL_DKIM_PURPOSE: string = 'dkim'

export const CLOUDFLARE_EMAIL_DKIM_LABEL: string = '_domainkey.'

export const CLOUDFLARE_EMAIL_SPF_START: RegExp = /^v=spf1(?:\s|$)/i

export const CLOUDFLARE_EMAIL_SPF_HOST: string = '_spf.mx.cloudflare.net'

export const CLOUDFLARE_EMAIL_MX_HOST: RegExp = /(?:^|[\s.])mx\.cloudflare\.net\.?$/i

export const CLOUDFLARE_EMAIL_FOREIGN_MX_KIND: string = 'foreign_mx'

export const CLOUDFLARE_EMAIL_FOREIGN_MX_DETAIL: string = `The mail of this domain goes to another mail service. Nothing was changed. To receive here, delete the MX records of that service at ${CLOUDFLARE_NAME}. To keep that service, add a subdomain that receives here, such as in.example.com. An inbox can then take the mail you forward to it.`

export const CLOUDFLARE_EMAIL_ROUTING_PAGE: string = '50'

export const CLOUDFLARE_EMAIL_ROUTING_PAGES_MAX: number = 10

export const CLOUDFLARE_EMAIL_MATCH_ALL: string = 'all'

export const CLOUDFLARE_EMAIL_MATCH_LITERAL: string = 'literal'

export const CLOUDFLARE_EMAIL_MATCH_TO: string = 'to'

export const CLOUDFLARE_EMAIL_ACTION_WORKER: string = 'worker'

export const CLOUDFLARE_EMAIL_ACTION_DROP: string = 'drop'

export const CLOUDFLARE_EMAIL_SPREAD_WAITS_MS: readonly number[] = [
  1_000, 2_000, 4_000, 8_000, 15_000,
]

export const CLOUDFLARE_EMAIL_EVENTS: CloudflareEmailEvents = {
  DELIVERED: 'cf.email.sending.message.delivered',
  DEFERRED: 'cf.email.sending.message.deferred',
  BOUNCED: 'cf.email.sending.message.bounced',
  FAILED: 'cf.email.sending.message.failed',
  REJECTED: 'cf.email.sending.message.rejected',
  COMPLAINED: 'cf.email.sending.message.complained',
}

export const CLOUDFLARE_EMAIL_EVENT_STEM: string = 'cf.email.sending.'

export const CLOUDFLARE_EMAIL_EVENT_TYPES: Record<string, string> = {
  [CLOUDFLARE_EMAIL_EVENTS.DELIVERED]: DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERED,
  [CLOUDFLARE_EMAIL_EVENTS.DEFERRED]: DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERY_DELAYED,
  [CLOUDFLARE_EMAIL_EVENTS.BOUNCED]: DASHBOARD_PLATFORM_EVENTS.EMAIL_BOUNCED,
  [CLOUDFLARE_EMAIL_EVENTS.FAILED]: DASHBOARD_PLATFORM_EVENTS.EMAIL_FAILED,
  [CLOUDFLARE_EMAIL_EVENTS.REJECTED]: DASHBOARD_PLATFORM_EVENTS.EMAIL_FAILED,
  [CLOUDFLARE_EMAIL_EVENTS.COMPLAINED]: DASHBOARD_PLATFORM_EVENTS.EMAIL_COMPLAINED,
}

export const CLOUDFLARE_EMAIL_UNSENT_EVENTS: readonly string[] = [
  CLOUDFLARE_EMAIL_EVENTS.FAILED,
  CLOUDFLARE_EMAIL_EVENTS.REJECTED,
]

export const CLOUDFLARE_EMAIL_SUPPRESSED: string = 'suppressed'

export const CLOUDFLARE_EMAIL_PARTIES_SENT_TO: readonly string[] = ['', 'recipient']

export const CLOUDFLARE_EMAIL_HARD: string = 'hard'

export const CLOUDFLARE_EMAIL_FAILED_DETAILS: Record<string, string> = {
  delivery_failed: `${CLOUDFLARE_NAME} could not hand it to the mail server of the recipient.`,
}

export const CLOUDFLARE_EMAIL_EVENT_ID_PREFIX: string = 'cf:'

export const CLOUDFLARE_EMAIL_SENT_ID_PREFIX: string = 'cf-sent:'

export const CLOUDFLARE_EMAIL_SUPPRESSED_ID_PREFIX: string = 'cf-suppressed:'

export const CLOUDFLARE_EMAIL_NAMED_ID_PREFIX: string = 'cf-named:'

export const CLOUDFLARE_EMAIL_HEARD_ID_PREFIX: string = 'cf-heard:'

export const CLOUDFLARE_EMAIL_TOLD_ID_PREFIX: string = 'cf-told:'

export const CLOUDFLARE_EMAIL_LEFT_ID_PREFIX: string = 'cf-left:'

export const CLOUDFLARE_EMAIL_NOTE_TYPE: string = 'cf.email.sending.message'

export const CLOUDFLARE_EMAIL_INBOUND_ID_PREFIX: string = 'cf-in:'

export const CLOUDFLARE_EMAIL_MAIL_MAX_BYTES: number = 26 * MIB

export const CLOUDFLARE_EMAIL_MAIL_LANES: number = 2

export const CLOUDFLARE_EMAIL_MAIL_WAITING: number = 20

export const CLOUDFLARE_EMAIL_AUTHORITY: string = 'mx.cloudflare.net'

export const CLOUDFLARE_EMAIL_MAIL_DATE: string = 'date'

export const CLOUDFLARE_EMAIL_CORRELATION_MS: number = 604_800_000

export const CLOUDFLARE_EMAIL_CORRELATION_ROWS: number = 1_000

export const CLOUDFLARE_EMAIL_CORRELATION_LOOKED: number = 40

export const CLOUDFLARE_EMAIL_CORRELATION_SKEW_MS: number = 60_000

export const CLOUDFLARE_EMAIL_ID_EDGES: RegExp = /^[<\s]+|[>\s]+$/g

export const CLOUDFLARE_EMAIL_ID_HOST: RegExp = /@[^@]*$/

export const CLOUDFLARE_EMAIL_ID_SHAPE: RegExp = /^<.+>$/

export const CLOUDFLARE_EMAIL_SUPPRESSION_REASONS: CloudflareEmailSuppressionReasons = {
  MANUAL: 'manual',
  COMPLAINT: 'complaint',
  HARD_BOUNCE: 'hard_bounce',
  SOFT_BOUNCE: 'soft_bounce',
  POLICY: 'policy',
}

export const CLOUDFLARE_EMAIL_SUPPRESSION_KINDS: Record<string, DashboardSuppressionReason> = {
  [CLOUDFLARE_EMAIL_SUPPRESSION_REASONS.MANUAL]: DASHBOARD_SUPPRESSION_REASONS.MANUAL,
  [CLOUDFLARE_EMAIL_SUPPRESSION_REASONS.COMPLAINT]: DASHBOARD_SUPPRESSION_REASONS.COMPLAINT,
  [CLOUDFLARE_EMAIL_SUPPRESSION_REASONS.HARD_BOUNCE]: DASHBOARD_SUPPRESSION_REASONS.BOUNCE,
  [CLOUDFLARE_EMAIL_SUPPRESSION_REASONS.SOFT_BOUNCE]: DASHBOARD_SUPPRESSION_REASONS.BOUNCE,
  [CLOUDFLARE_EMAIL_SUPPRESSION_REASONS.POLICY]: DASHBOARD_SUPPRESSION_REASONS.MANUAL,
}

export const CLOUDFLARE_EMAIL_REASON_FILTERS: Record<DashboardSuppressionReason, string[]> = {
  [DASHBOARD_SUPPRESSION_REASONS.MANUAL]: [
    CLOUDFLARE_EMAIL_SUPPRESSION_REASONS.MANUAL,
    CLOUDFLARE_EMAIL_SUPPRESSION_REASONS.POLICY,
  ],
  [DASHBOARD_SUPPRESSION_REASONS.COMPLAINT]: [CLOUDFLARE_EMAIL_SUPPRESSION_REASONS.COMPLAINT],
  [DASHBOARD_SUPPRESSION_REASONS.BOUNCE]: [
    CLOUDFLARE_EMAIL_SUPPRESSION_REASONS.HARD_BOUNCE,
    CLOUDFLARE_EMAIL_SUPPRESSION_REASONS.SOFT_BOUNCE,
  ],
}

export const CLOUDFLARE_EMAIL_ONE_DOMAIN: string = 'sending_domain'

export const CLOUDFLARE_EMAIL_WHOLE_ACCOUNT: string = 'account'

export const CLOUDFLARE_EMAIL_LISTED_OUTCOMES: CloudflareEmailListedOutcomes = {
  PROCESSED: 'processed',
  SKIPPED: 'skipped',
  INVALID: 'invalid',
  ERROR: 'error',
}

export const CLOUDFLARE_EMAIL_LISTED_AT_ONCE: number = 500

export const CLOUDFLARE_EMAIL_LISTED_GAP_MS: number = 6_500

export const CLOUDFLARE_EMAIL_LISTED_READ: string = '1000'

export const CLOUDFLARE_EMAIL_LISTED_OFTEN: string = `${CLOUDFLARE_NAME} takes ten lists of addresses a minute.`

export const CLOUDFLARE_EMAIL_LISTED_BUSY: Record<string, string> = {
  http_429: CLOUDFLARE_EMAIL_LISTED_OFTEN,
  [CLOUDFLARE_EMAIL_THROTTLED_CODE]: CLOUDFLARE_EMAIL_LISTED_OFTEN,
}

export const CLOUDFLARE_EMAIL_LISTED_PAGES_MAX: number = 20

export const CLOUDFLARE_EMAIL_LISTED_JOIN: string = '|'

export const CLOUDFLARE_EMAIL_LISTED_MS: number = 120_000

export const cloudflareEmailListedFor = (domain: string): string =>
  `It holds for mail from ${domain}.`

export const cloudflareEmailListedUntil = (day: string): string =>
  `${CLOUDFLARE_NAME} lifts it by itself on ${day}.`

export const CLOUDFLARE_EMAIL_NO_LIST: string = `Add and verify a domain first: the ${CLOUDFLARE_NAME} account that holds it keeps this list.`

export const CLOUDFLARE_EMAIL_KEPT_SUPPRESSION: string = `${CLOUDFLARE_NAME} keeps this address on its list itself, and only ${CLOUDFLARE_NAME} can lift it.`

export const CLOUDFLARE_RELAY_NAME_LENGTH: number = 10

export const CLOUDFLARE_RELAY_FRESH_MS: number = 43_200_000

export const CLOUDFLARE_RELAY_REMEMBERED_MS: number = 60_000

export const CLOUDFLARE_RELAY_SECRET_PURPOSE: string = 'cloudflare-relay'

export const CLOUDFLARE_RELAY_CLOCK_MS: number = 900_000

export const CLOUDFLARE_RELAY_REFUSAL: string = 'events:'

export const CLOUDFLARE_RELAY_QUEUE_SOURCE: string = 'email.sending'

export const CLOUDFLARE_RELAY_QUEUE_TARGET: string = 'queues.queue'

export const CLOUDFLARE_RELAY_CONSUMER: Record<string, number> = {
  batch_size: 25,
  max_retries: 100,
  max_wait_time_ms: 3_000,
  retry_delay: 30,
}
