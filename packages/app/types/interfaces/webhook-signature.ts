import type { SiteToolBytes } from '@/types/types/site-tool-bytes'
import type { SiteToolFindingKind } from '@/types/types/site-tools'
import type {
  WebhookBodyChange,
  WebhookFormatId,
  WebhookGap,
  WebhookHashUse,
  WebhookKeyUse,
  WebhookSecretNote,
  WebhookShape,
  WebhookSignedText,
  WebhookSpelling,
  WebhookWriting,
} from '@/types/types/webhook-signature'

export interface WebhookFormatIds {
  STANDARD_WEBHOOKS: 'standard-webhooks'
  SVIX: 'svix'
  PRODUCT: 'product'
  STRIPE: 'stripe'
  GITHUB: 'github'
  SHOPIFY: 'shopify'
  SLACK: 'slack'
  MAILGUN: 'mailgun'
  OTHER: 'other'
}

export interface WebhookShapes {
  PAIRS: 'pairs'
  LIST: 'list'
  LEAD: 'lead'
  BARE: 'bare'
}

export interface WebhookSpellings {
  HEX: 'hex'
  BASE64: 'base64'
}

export interface WebhookWritings {
  HEX: 'hex'
  CAPITALS: 'capitals'
  BASE64: 'base64'
  TWICE: 'twice'
  SHORT: 'short'
  LONG: 'long'
  UNREADABLE: 'unreadable'
}

export interface WebhookKeyUses {
  TEXT: 'text'
  REST: 'rest'
  DECODED: 'decoded'
  HEX: 'hex'
  LINE: 'line'
  QUOTED: 'quoted'
}

export interface WebhookSignedTexts {
  BODY: 'body'
  TIME_BODY: 'time.body'
  ID_TIME_BODY: 'id.time.body'
  VERSION_TIME_BODY: 'v0:time:body'
  TIME_COLON_BODY: 'time:body'
  TIME_JOINED_BODY: 'time+body'
  TIME_TOKEN: 'time+token'
}

export interface WebhookBodyChanges {
  TRIMMED: 'trimmed'
  LINE: 'line'
  RETURNS: 'returns'
  COMPACT: 'compact'
  SPACED: 'spaced'
  INDENTED: 'indented'
  REWRITTEN: 'rewritten'
  SLASHES: 'slashes'
  CODES: 'codes'
  CHARACTERS: 'characters'
  MARKUP: 'markup'
  EMPTY: 'empty'
  UNDEFINED: 'undefined'
  OBJECT: 'object'
  NO_FIELDS: 'no-fields'
}

export interface WebhookHashUses {
  HMAC: 'hmac'
  PLAIN: 'plain'
  JOINED: 'joined'
  SWAPPED: 'swapped'
}

export interface WebhookSecretNotes {
  SPACES: 'spaces'
  QUOTES: 'quotes'
  VERSION: 'version'
  API_KEY: 'api-key'
  ENDPOINT: 'endpoint'
  PUBLIC_KEY: 'public-key'
  MASKED: 'masked'
  NOT_BASE64: 'not-base64'
}

export interface WebhookGaps {
  EVERYTHING: 'everything'
  SIGNATURE: 'signature'
  PARTS: 'parts'
  BODY: 'body'
  SECRET: 'secret'
  LONG: 'long'
}

export interface WebhookMailgunParts {
  TIMESTAMP: 'signature.timestamp'
  TOKEN: 'signature.token'
  SIGNATURE: 'signature.signature'
}

export interface WebhookFormat {
  id: WebhookFormatId
  signature: string[]
  time: string
  message: string
  shape: WebhookShape
  scheme: string
  spelling: WebhookSpelling
  key: WebhookKeyUse
  text: WebhookSignedText
  tolerance: number
}

export interface WebhookTexts {
  headers: string
  body: string
  secret: string
  own: string
}

export interface WebhookInput extends WebhookTexts {
  asked: WebhookFormatId | null
  now: number
}

export interface WebhookDigest {
  digest: string
  writing: WebhookWriting
}

export interface WebhookSignature {
  scheme: string
  text: string
  digest: string
}

export interface WebhookRequest {
  format: WebhookFormat
  signatures: WebhookSignature[]
  aside: string[]
  id: string
  time: string
  token: string
  secretEnd: string
  bodyEnd: string
  old: boolean
  missing: string[]
}

export interface WebhookSecret {
  text: string
  rest: string
  notes: WebhookSecretNote[]
}

export interface WebhookKey {
  use: WebhookKeyUse
  bytes: SiteToolBytes
}

export interface WebhookBody {
  text: string
  changes: WebhookBodyChange[]
}

export interface WebhookJsonStyle {
  item: string
  pair: string
  indent: number
  change: WebhookBodyChange
}

export interface WebhookJsonSpelling {
  changes: WebhookBodyChange[]
  write: (token: string) => string
}

export interface WebhookSignedParts {
  id: string
  time: string
  token: string
  body: string
}

export interface WebhookTrial {
  key: WebhookKey
  body: WebhookBody
  text: WebhookSignedText
  faults: number
}

export interface WebhookMatch {
  at: number
  hash: WebhookHashUse
  key: WebhookKeyUse
  text: WebhookSignedText
  changes: WebhookBodyChange[]
}

export interface WebhookOwn extends WebhookDigest {
  match: WebhookMatch | null
}

export interface WebhookVerdict {
  request: WebhookRequest
  secret: WebhookSecret
  expected: string
  header: string
  signed: string
  received: WebhookMatch | null
  own: WebhookOwn | null
  bodyDigest: string
  age: number | null
  inMilliseconds: boolean
}

export interface WebhookAnswer {
  gap: WebhookGap | null
  missing: string[]
  format: WebhookFormat | null
  verdict: WebhookVerdict | null
}

export interface WebhookHeader {
  name: string
  value: string
}

export interface WebhookTest {
  headers: WebhookHeader[]
  body: string
}

export interface WebhookTestInput {
  format: WebhookFormat
  secret: string
  body: string
  now: number
  random: string
}

export interface WebhookFacts {
  name: string
  code: string
}

export interface WebhookFace {
  title: () => string
  line: (facts: WebhookFacts) => string
}

export interface WebhookEmptyFacts {
  name: string
  names: string
  inBody: boolean
  named: boolean
}

export interface WebhookEmpty {
  title: () => string
  line: (facts: WebhookEmptyFacts) => string
}

export interface WebhookFinding {
  id: string
  kind: SiteToolFindingKind
  title: string
  line: string
}
