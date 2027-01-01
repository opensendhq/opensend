import type {
  WebhookBody,
  WebhookBodyChanges,
  WebhookFormat,
  WebhookFormatIds,
  WebhookGaps,
  WebhookHashUses,
  WebhookJsonStyle,
  WebhookKeyUses,
  WebhookMailgunParts,
  WebhookSecretNotes,
  WebhookShapes,
  WebhookSignedTexts,
  WebhookSpellings,
  WebhookTexts,
  WebhookWritings,
} from '@/types/interfaces/webhook-signature'
import type { WebhookFormatId } from '@/types/types/webhook-signature'
import { DASHBOARD_WEBHOOK_SECRET_PREFIX } from '@repo/api/constants/dashboard'
import { DASHBOARD_WEBHOOK_SIGNATURE_HEADER } from '@repo/api/constants/dashboard-webhooks'
import { PRODUCT_KEY_PREFIX, PRODUCT_NAME } from '@repo/api/constants/product-config'

export const WEBHOOK_FORMAT_IDS: WebhookFormatIds = {
  STANDARD_WEBHOOKS: 'standard-webhooks',
  SVIX: 'svix',
  PRODUCT: 'product',
  STRIPE: 'stripe',
  GITHUB: 'github',
  SHOPIFY: 'shopify',
  SLACK: 'slack',
  MAILGUN: 'mailgun',
  OTHER: 'other',
}

export const WEBHOOK_FORMAT_NAMES: Record<Exclude<WebhookFormatId, WebhookFormatIds['OTHER']>, string> = {
  [WEBHOOK_FORMAT_IDS.STANDARD_WEBHOOKS]: 'Standard Webhooks',
  [WEBHOOK_FORMAT_IDS.SVIX]: 'Svix',
  [WEBHOOK_FORMAT_IDS.PRODUCT]: PRODUCT_NAME,
  [WEBHOOK_FORMAT_IDS.STRIPE]: 'Stripe',
  [WEBHOOK_FORMAT_IDS.GITHUB]: 'GitHub',
  [WEBHOOK_FORMAT_IDS.SHOPIFY]: 'Shopify',
  [WEBHOOK_FORMAT_IDS.SLACK]: 'Slack',
  [WEBHOOK_FORMAT_IDS.MAILGUN]: 'Mailgun',
}

export const WEBHOOK_SHAPES: WebhookShapes = {
  PAIRS: 'pairs',
  LIST: 'list',
  LEAD: 'lead',
  BARE: 'bare',
}

export const WEBHOOK_SPELLINGS: WebhookSpellings = {
  HEX: 'hex',
  BASE64: 'base64',
}

export const WEBHOOK_WRITINGS: WebhookWritings = {
  HEX: 'hex',
  CAPITALS: 'capitals',
  BASE64: 'base64',
  TWICE: 'twice',
  SHORT: 'short',
  LONG: 'long',
  UNREADABLE: 'unreadable',
}

export const WEBHOOK_KEY_USES: WebhookKeyUses = {
  TEXT: 'text',
  REST: 'rest',
  DECODED: 'decoded',
  HEX: 'hex',
  LINE: 'line',
  QUOTED: 'quoted',
}

export const WEBHOOK_SIGNED_TEXTS: WebhookSignedTexts = {
  BODY: 'body',
  TIME_BODY: 'time.body',
  ID_TIME_BODY: 'id.time.body',
  VERSION_TIME_BODY: 'v0:time:body',
  TIME_COLON_BODY: 'time:body',
  TIME_JOINED_BODY: 'time+body',
  TIME_TOKEN: 'time+token',
}

export const WEBHOOK_BODY_CHANGES: WebhookBodyChanges = {
  TRIMMED: 'trimmed',
  LINE: 'line',
  RETURNS: 'returns',
  COMPACT: 'compact',
  SPACED: 'spaced',
  INDENTED: 'indented',
  REWRITTEN: 'rewritten',
  SLASHES: 'slashes',
  CODES: 'codes',
  CHARACTERS: 'characters',
  MARKUP: 'markup',
  EMPTY: 'empty',
  UNDEFINED: 'undefined',
  OBJECT: 'object',
  NO_FIELDS: 'no-fields',
}

export const WEBHOOK_HASH_USES: WebhookHashUses = {
  HMAC: 'hmac',
  PLAIN: 'plain',
  JOINED: 'joined',
  SWAPPED: 'swapped',
}

export const WEBHOOK_SECRET_NOTES: WebhookSecretNotes = {
  SPACES: 'spaces',
  QUOTES: 'quotes',
  VERSION: 'version',
  API_KEY: 'api-key',
  ENDPOINT: 'endpoint',
  PUBLIC_KEY: 'public-key',
  MASKED: 'masked',
  NOT_BASE64: 'not-base64',
}

export const WEBHOOK_GAPS: WebhookGaps = {
  EVERYTHING: 'everything',
  SIGNATURE: 'signature',
  PARTS: 'parts',
  BODY: 'body',
  SECRET: 'secret',
  LONG: 'long',
}

export const WEBHOOK_MAILGUN_PARTS: WebhookMailgunParts = {
  TIMESTAMP: 'signature.timestamp',
  TOKEN: 'signature.token',
  SIGNATURE: 'signature.signature',
}

export const WEBHOOK_BLANK: WebhookTexts = { headers: '', body: '', secret: '', own: '' }

export const WEBHOOK_TOLERANCE_S: number = 300

export const WEBHOOK_STANDARD: WebhookFormat = {
  id: WEBHOOK_FORMAT_IDS.STANDARD_WEBHOOKS,
  signature: ['webhook-signature'],
  time: 'webhook-timestamp',
  message: 'webhook-id',
  shape: WEBHOOK_SHAPES.LIST,
  scheme: 'v1',
  spelling: WEBHOOK_SPELLINGS.BASE64,
  key: WEBHOOK_KEY_USES.DECODED,
  text: WEBHOOK_SIGNED_TEXTS.ID_TIME_BODY,
  tolerance: WEBHOOK_TOLERANCE_S,
}

export const WEBHOOK_SVIX: WebhookFormat = {
  ...WEBHOOK_STANDARD,
  id: WEBHOOK_FORMAT_IDS.SVIX,
  signature: ['svix-signature'],
  time: 'svix-timestamp',
  message: 'svix-id',
}

export const WEBHOOK_STRIPE: WebhookFormat = {
  id: WEBHOOK_FORMAT_IDS.STRIPE,
  signature: ['Stripe-Signature'],
  time: '',
  message: '',
  shape: WEBHOOK_SHAPES.PAIRS,
  scheme: 'v1',
  spelling: WEBHOOK_SPELLINGS.HEX,
  key: WEBHOOK_KEY_USES.TEXT,
  text: WEBHOOK_SIGNED_TEXTS.TIME_BODY,
  tolerance: WEBHOOK_TOLERANCE_S,
}

export const WEBHOOK_PRODUCT: WebhookFormat = {
  ...WEBHOOK_STRIPE,
  id: WEBHOOK_FORMAT_IDS.PRODUCT,
  signature: [DASHBOARD_WEBHOOK_SIGNATURE_HEADER],
}

export const WEBHOOK_GITHUB: WebhookFormat = {
  id: WEBHOOK_FORMAT_IDS.GITHUB,
  signature: ['X-Hub-Signature-256'],
  time: '',
  message: '',
  shape: WEBHOOK_SHAPES.LEAD,
  scheme: 'sha256',
  spelling: WEBHOOK_SPELLINGS.HEX,
  key: WEBHOOK_KEY_USES.TEXT,
  text: WEBHOOK_SIGNED_TEXTS.BODY,
  tolerance: 0,
}

export const WEBHOOK_SHOPIFY: WebhookFormat = {
  id: WEBHOOK_FORMAT_IDS.SHOPIFY,
  signature: ['X-Shopify-Hmac-Sha256', 'Shopify-Hmac-Sha256'],
  time: '',
  message: '',
  shape: WEBHOOK_SHAPES.BARE,
  scheme: '',
  spelling: WEBHOOK_SPELLINGS.BASE64,
  key: WEBHOOK_KEY_USES.TEXT,
  text: WEBHOOK_SIGNED_TEXTS.BODY,
  tolerance: 0,
}

export const WEBHOOK_SLACK: WebhookFormat = {
  id: WEBHOOK_FORMAT_IDS.SLACK,
  signature: ['X-Slack-Signature'],
  time: 'X-Slack-Request-Timestamp',
  message: '',
  shape: WEBHOOK_SHAPES.LEAD,
  scheme: 'v0',
  spelling: WEBHOOK_SPELLINGS.HEX,
  key: WEBHOOK_KEY_USES.TEXT,
  text: WEBHOOK_SIGNED_TEXTS.VERSION_TIME_BODY,
  tolerance: WEBHOOK_TOLERANCE_S,
}

export const WEBHOOK_MAILGUN: WebhookFormat = {
  id: WEBHOOK_FORMAT_IDS.MAILGUN,
  signature: [],
  time: '',
  message: '',
  shape: WEBHOOK_SHAPES.BARE,
  scheme: '',
  spelling: WEBHOOK_SPELLINGS.HEX,
  key: WEBHOOK_KEY_USES.TEXT,
  text: WEBHOOK_SIGNED_TEXTS.TIME_TOKEN,
  tolerance: 0,
}

export const WEBHOOK_OTHER: WebhookFormat = {
  id: WEBHOOK_FORMAT_IDS.OTHER,
  signature: [],
  time: '',
  message: '',
  shape: WEBHOOK_SHAPES.BARE,
  scheme: '',
  spelling: WEBHOOK_SPELLINGS.HEX,
  key: WEBHOOK_KEY_USES.TEXT,
  text: WEBHOOK_SIGNED_TEXTS.BODY,
  tolerance: 0,
}

export const WEBHOOK_FORMATS: WebhookFormat[] = [
  WEBHOOK_PRODUCT,
  WEBHOOK_STRIPE,
  WEBHOOK_GITHUB,
  WEBHOOK_SHOPIFY,
  WEBHOOK_SLACK,
  WEBHOOK_SVIX,
  WEBHOOK_STANDARD,
  WEBHOOK_MAILGUN,
  WEBHOOK_OTHER,
]

export const WEBHOOK_TIMED_TEXTS: string[] = [
  WEBHOOK_SIGNED_TEXTS.TIME_BODY,
  WEBHOOK_SIGNED_TEXTS.ID_TIME_BODY,
  WEBHOOK_SIGNED_TEXTS.VERSION_TIME_BODY,
]

export const WEBHOOK_TRIED_TEXTS: WebhookFormat['text'][] = [
  WEBHOOK_SIGNED_TEXTS.BODY,
  WEBHOOK_SIGNED_TEXTS.TIME_BODY,
  WEBHOOK_SIGNED_TEXTS.ID_TIME_BODY,
  WEBHOOK_SIGNED_TEXTS.VERSION_TIME_BODY,
  WEBHOOK_SIGNED_TEXTS.TIME_COLON_BODY,
  WEBHOOK_SIGNED_TEXTS.TIME_JOINED_BODY,
]

export const WEBHOOK_OLD_GITHUB_HEADER: string = 'X-Hub-Signature'

export const WEBHOOK_SECRET_PREFIX: string = DASHBOARD_WEBHOOK_SECRET_PREFIX

export const WEBHOOK_SECRET_VERSION: string = 'v1,'

export const WEBHOOK_PUBLIC_KEY: RegExp = /^wh[sp]k_/

export const WEBHOOK_MASKED: RegExp = /\*{3}|\u2022{3}|\.{3}$|\u2026$/

export const WEBHOOK_API_KEYS: Partial<Record<WebhookFormatId, string[]>> = {
  [WEBHOOK_FORMAT_IDS.STRIPE]: ['sk_', 'rk_', 'pk_'],
  [WEBHOOK_FORMAT_IDS.PRODUCT]: [PRODUCT_KEY_PREFIX],
}

export const WEBHOOK_ENDPOINT_IDS: Partial<Record<WebhookFormatId, string[]>> = {
  [WEBHOOK_FORMAT_IDS.STRIPE]: ['we_', 'ed_'],
  [WEBHOOK_FORMAT_IDS.PRODUCT]: ['wh_'],
}

export const WEBHOOK_QUOTES: string[] = ['"', "'", '`']

export const WEBHOOK_HEADERS_LIMIT: number = 32_000

export const WEBHOOK_BODY_LIMIT: number = 1_000_000

export const WEBHOOK_LARGE_BODY: number = 200_000

export const WEBHOOK_SECRET_LIMIT: number = 4_000

export const WEBHOOK_TRIAL_TEXT: number = 60_000_000

export const WEBHOOK_TRIALS_AT_ONCE: number = 48

export const WEBHOOK_JSON_DEPTH: number = 64

export const WEBHOOK_SHORT_TEXT: number = 90

export const WEBHOOK_MS_PER_SECOND: number = 1_000

export const WEBHOOK_MILLISECOND_DIGITS: number = 12

export const WEBHOOK_HMAC: HmacImportParams = { name: 'HMAC', hash: 'SHA-256' }

export const WEBHOOK_HASH: string = 'SHA-256'

export const WEBHOOK_KEY_ACTIONS: KeyUsage[] = ['sign']

export const WEBHOOK_LINE_BREAK: RegExp = /\r\n|\n|\r/

export const WEBHOOK_LINE_BREAKS: RegExp = /\r\n|\n|\r/g

export const WEBHOOK_SPACES: RegExp = /\s+/

export const WEBHOOK_CURL_HEADER: RegExp = /(?:-H|--header)\s{0,8}(['"])([^\r\n]{1,2000}?)\1/g

export const WEBHOOK_QUOTED_HEADER: RegExp =
  /(['"])([A-Za-z][A-Za-z0-9_-]{1,80})\1\s{0,8}(?:=>|:|,)\s{0,8}\[?\s{0,8}(['"])([^\r\n'"]{1,4000})\3/g

export const WEBHOOK_HEADER_LINE: RegExp =
  /^["'[({$]{0,3}([A-Za-z][A-Za-z0-9_-]{0,80})["'\])]{0,2}\s{0,8}(=>|:|=)\s{0,8}(.*)$/

export const WEBHOOK_VALUE_END: RegExp = /[\s,;\\]{1,20}$/

export const WEBHOOK_VALUE_QUOTES: RegExp = /^["'[(]{1,3}|["'\])}]{1,3}$/g

export const WEBHOOK_TIME_PAIR: RegExp = /(?:^|[,;\s])(?:t|ts|time|timestamp)=(\d{10,13})(?!\d)/

export const WEBHOOK_TIME_NAME: RegExp = /time/

export const WEBHOOK_ID_NAME: RegExp = /(?:^|-)(?:id|delivery)$/

export const WEBHOOK_SIGNED_NAME: RegExp = /signature|hmac|sign$/

export const WEBHOOK_UNNAMED: string = 'signature'

export const WEBHOOK_DIGITS: RegExp = /^\d{1,16}$/

export const WEBHOOK_TOKEN_GAPS: RegExp = /[\s,;:"'()[\]{}]+/

export const WEBHOOK_HEX_TOKEN: RegExp = /^(?:[A-Za-z0-9_-]{1,16}=)?([0-9a-fA-F]+)$/

export const WEBHOOK_BASE64_TOKEN: RegExp =
  /^(?:[A-Za-z0-9_-]{1,16}=)?([A-Za-z0-9+/_-]{26,90}={0,2})$/

export const WEBHOOK_LOWER_HEX: RegExp = /[a-f]/

export const WEBHOOK_UPPER_HEX: RegExp = /[A-F]/

export const WEBHOOK_HEX_DIGEST: RegExp = /^[0-9a-f]{64}$/i

export const WEBHOOK_DIGEST_BYTES: number = 32

export const WEBHOOK_SHORT_BYTES: number = 20

export const WEBHOOK_LONG_BYTES: number = 64

export const WEBHOOK_BASE64_SHAPE: RegExp = /^[A-Za-z0-9+/_-]+={0,2}$/

export const WEBHOOK_MASKED_END: RegExp = /\*([A-Za-z0-9+/]{1,12}=*)$/

export const WEBHOOK_BODY_END: RegExp = /^[0-9a-f]{4,64}$/

export const WEBHOOK_JSON_SPACE: RegExp = /\s/

export const WEBHOOK_JSON_MARKS: string = '{}[],:'

export const WEBHOOK_BEYOND_ASCII: RegExp = /[\u0080-\uffff]/g

export const WEBHOOK_ESCAPE: RegExp = /\\(u[0-9a-fA-F]{4}|[\s\S])/g

export const WEBHOOK_SLASH: RegExp = /\//g

export const WEBHOOK_MARKUP: RegExp = /[<>&]/g

export const WEBHOOK_FIRST_PRINTABLE: number = 32

export const WEBHOOK_HEX_WIDTH: number = 4

export const WEBHOOK_JSON_STYLES: WebhookJsonStyle[] = [
  { item: ',', pair: ':', indent: 0, change: WEBHOOK_BODY_CHANGES.COMPACT },
  { item: ', ', pair: ': ', indent: 0, change: WEBHOOK_BODY_CHANGES.SPACED },
  { item: ',', pair: ': ', indent: 2, change: WEBHOOK_BODY_CHANGES.INDENTED },
  { item: ',', pair: ': ', indent: 4, change: WEBHOOK_BODY_CHANGES.INDENTED },
]

export const WEBHOOK_LOST_BODIES: WebhookBody[] = [
  { text: '', changes: [WEBHOOK_BODY_CHANGES.EMPTY] },
  { text: 'undefined', changes: [WEBHOOK_BODY_CHANGES.UNDEFINED] },
  { text: 'null', changes: [WEBHOOK_BODY_CHANGES.UNDEFINED] },
  { text: '[object Object]', changes: [WEBHOOK_BODY_CHANGES.OBJECT] },
  { text: '{}', changes: [WEBHOOK_BODY_CHANGES.NO_FIELDS] },
]

export const WEBHOOK_TYPE_HEADER: string = 'Content-Type'

export const WEBHOOK_JSON_TYPE: string = 'application/json'

export const WEBHOOK_FORM_TYPE: string = 'application/x-www-form-urlencoded'

export const WEBHOOK_ID_PREFIX: string = 'msg_'

export const WEBHOOK_ID_LENGTH: number = 27

export const WEBHOOK_RANDOM_BYTES: number = 25

export const WEBHOOK_MAILGUN_TOKEN_LENGTH: number = 50

export const WEBHOOK_BODY_IN_COMMAND: number = 4_000

export const WEBHOOK_BODY_FILE: string = 'body.txt'

export const WEBHOOK_SHELL_QUOTE: RegExp = /'/g

export const WEBHOOK_SHELL_QUOTED: string = `'\\''`

export const WEBHOOK_MINUTE_S: number = 60

export const WEBHOOK_SPACES_ANY: RegExp = /\s+/g

export const WEBHOOK_TIME_TEXT: RegExp = /^(.+)T(\d\d:\d\d:\d\d).*$/
