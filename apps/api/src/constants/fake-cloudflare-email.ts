import { CLOUDFLARE_EMAIL_PERMISSIONS } from '#api/constants/cloudflare-names'
import type {
  FakeCloudflareSubdomainAnswers,
  FakeCloudflareWords,
} from '#api/types/interfaces/fake-cloudflare-email'

export const FAKE_CLOUDFLARE_ACCOUNT: string = 'acc0000000000000000000000000000a'

export const FAKE_CLOUDFLARE_ACCOUNT_NAME: string = 'Acme'

export const FAKE_CLOUDFLARE_OK: number = 200

export const FAKE_CLOUDFLARE_WORDS: FakeCloudflareWords = {
  SENDER: 'email.sending.error.email.sender_not_configured',
  LISTED: 'email.sending.error.email.recipient_suppressed',
  PLAN: 'email.sending.error.email.recipient_plan_restricted',
}

export const FAKE_CLOUDFLARE_MISSING: number = 10_007

export const FAKE_CLOUDFLARE_PATH_START: number = 3

export const FAKE_CLOUDFLARE_ZONES: string = 'zones'

export const FAKE_CLOUDFLARE_SEND: string = 'email/sending/send'

export const FAKE_CLOUDFLARE_REQUESTS_MAX: number = 1_200

export const FAKE_CLOUDFLARE_REQUESTS_WINDOW_MS: number = 300_000

export const FAKE_CLOUDFLARE_REQUESTS_CODE: number = 971

export const FAKE_CLOUDFLARE_LISTS_MAX: number = 10

export const FAKE_CLOUDFLARE_LISTS_OFTEN: string = 'Rate limit exceeded'

export const FAKE_CLOUDFLARE_LISTS_WINDOW_MS: number = 60_000

export const FAKE_CLOUDFLARE_LISTED_MAX: number = 1_000

export const FAKE_CLOUDFLARE_ID_PAD: number = 4

export const FAKE_CLOUDFLARE_TOKEN_MIN: number = 20

export const FAKE_CLOUDFLARE_PAGE: number = 50

export const FAKE_CLOUDFLARE_LIST_PAGE: number = 100

export const FAKE_CLOUDFLARE_LIST_PAGE_MAX: number = 1_000

export const FAKE_CLOUDFLARE_ZONES_PAGE: number = 20

export const FAKE_CLOUDFLARE_ZONES_PAGE_MIN: number = 5

export const FAKE_CLOUDFLARE_ZONES_PAGE_MAX: number = 50

export const FAKE_CLOUDFLARE_SUBDOMAIN_ANSWERS: FakeCloudflareSubdomainAnswers = {
  TOLD: 'told',
  IGNORED: 'ignored',
  REFUSED: 'refused',
}

export const FAKE_CLOUDFLARE_RECIPIENTS_MAX: number = 50

export const FAKE_CLOUDFLARE_HEADER_MAX: number = 2_048

export const FAKE_CLOUDFLARE_HEADERS_MAX: number = 20

export const FAKE_CLOUDFLARE_HEADERS_BYTES: number = 16_384

export const FAKE_CLOUDFLARE_HEADER_LINE: number = 4

export const FAKE_CLOUDFLARE_OWN_HEADER: RegExp = /^X-[\w-]{1,98}$/i

export const FAKE_CLOUDFLARE_LISTED_HEADER: RegExp =
  /^(?:in-reply-to|references|thread-(?:index|topic)|list-(?:unsubscribe(?:-post)?|id|archive|help|owner|post|subscribe)|precedence|auto-submitted|content-language|keywords|comments|importance|priority|sensitivity|organization|require-recipient-valid-since|expires|reply-by|archived-at|otp-token)$/i

export const FAKE_CLOUDFLARE_HEADER_SHAPES: ReadonlyMap<string, RegExp> = new Map([
  ['precedence', /^(?:bulk|list|junk)$/],
  ['importance', /^(?:high|normal|low)$/],
  ['priority', /^(?:normal|non-urgent|urgent)$/],
  ['sensitivity', /^(?:personal|private|company-confidential)$/],
  ['list-unsubscribe', /^(?!.*<http:)(?=.*<(?:https:\/\/|mailto:)).*$/],
  ['list-unsubscribe-post', /^List-Unsubscribe=One-Click$/],
  ['auto-submitted', /^(?:(?!auto-notified)[a-z][a-z-]*(?: *;.*)?|auto-notified *;.*owner-(?:email|token)=.+)$/i],
  ['otp-token', /^"[^"]+"; *origin="https:\/\/[a-z\d.-]+(?::\d{1,5})?"$/],
  ['expires', /^(?:[A-Z][a-z]{2}, )?\d{1,2} [A-Z][a-z]{2} \d{4} [\d:]{5,8} (?:[+-]\d{4}|GMT)$/],
  ['reply-by', /^(?:[A-Z][a-z]{2}, )?\d{1,2} [A-Z][a-z]{2} \d{4} [\d:]{5,8} (?:[+-]\d{4}|GMT)$/],
])

export const FAKE_CLOUDFLARE_POST_HEADER: string = 'list-unsubscribe-post'

export const FAKE_CLOUDFLARE_LINK_HEADER: string = 'list-unsubscribe'

export const FAKE_CLOUDFLARE_SAFE_LINK: string = '<https://'

export const FAKE_CLOUDFLARE_ANYONE: string = 'arbitrary'

export const FAKE_CLOUDFLARE_HEALTHY: string = 'healthy'

export const FAKE_CLOUDFLARE_READY: string = 'ready'

export const FAKE_CLOUDFLARE_UNSET: string = 'unconfigured'

export const FAKE_CLOUDFLARE_CATCH_ALL: string = 'catch_all'

export const FAKE_CLOUDFLARE_EVENT_STEM: string = 'cf.email.sending.message.'

export const FAKE_CLOUDFLARE_EVENT_NAME: string = 'message.'

export const FAKE_CLOUDFLARE_SEND_FIELDS: readonly string[] = [
  'from',
  'to',
  'cc',
  'bcc',
  'reply_to',
  'subject',
  'text',
  'html',
  'headers',
  'attachments',
]

export const FAKE_CLOUDFLARE_RECIPIENT_FIELDS: readonly string[] = ['to', 'cc', 'bcc']

export const FAKE_CLOUDFLARE_FILE_FIELDS: readonly string[] = [
  'content',
  'content_id',
  'disposition',
  'filename',
  'type',
]

export const FAKE_CLOUDFLARE_PRINTABLE: RegExp = /^[\x20-\x7E]+$/

export const FAKE_CLOUDFLARE_LINE_BREAK: RegExp = /[\r\n]/

export const FAKE_CLOUDFLARE_SUBADDRESS: RegExp = /\+[^@]*@/

export const FAKE_CLOUDFLARE_NEEDS: [RegExp, string][] = [
  [/^zones$/, CLOUDFLARE_EMAIL_PERMISSIONS.ZONE],
  [/^zones\/[^/]+\/email\/routing\/rules/, CLOUDFLARE_EMAIL_PERMISSIONS.ROUTING_RULES],
  [/^zones\/[^/]+\/email\/routing/, CLOUDFLARE_EMAIL_PERMISSIONS.ZONE_SETTINGS],
  [/\/email\/sending/, CLOUDFLARE_EMAIL_PERMISSIONS.SENDING],
  [/\/(queues|event_subscriptions|workers)/, CLOUDFLARE_EMAIL_PERMISSIONS.WORKERS],
]

export const FAKE_CLOUDFLARE_RELAY_PRELUDE: string = `let reach = null
const Date = { now: null }
export const reachedBy = (given, now) => {
  reach = given
  Date.now = now
}
const fetch = (input, init) => reach(new Request(input, init))
`

export const FAKE_CLOUDFLARE_MODULE_START: string = 'data:text/javascript;base64,'
