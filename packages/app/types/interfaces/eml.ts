import type {
  EmlAlignment,
  EmlBodyState,
  EmlError,
  EmlFindingId,
  EmlLimit,
  EmlRisk,
  EmlSealKind,
} from '@/types/types/eml'
import type { SiteToolFindingKind } from '@/types/types/site-tools'
import type { SiteToolBytes } from '@/types/types/site-tool-bytes'
import type { HtmlEmailScan } from '@/types/interfaces/html-email'

export interface EmlErrors {
  EMPTY: 'empty'
  TOO_LARGE: 'too-large'
  OUTLOOK: 'outlook'
  HTML: 'html'
  NOT_A_MESSAGE: 'not-a-message'
  UNREADABLE: 'unreadable'
}

export interface EmlLimits {
  PARTS: 'parts'
  DEPTH: 'depth'
  HEADERS: 'headers'
  TEXT: 'text'
}

export interface EmlSealKinds {
  SMIME_SEALED: 'smime-sealed'
  SMIME_PACKED: 'smime-packed'
  SMIME_SIGNED: 'smime-signed'
  PGP_SEALED: 'pgp-sealed'
  PGP_SIGNED: 'pgp-signed'
}

export interface EmlAlignments {
  SAME: 'same'
  RELATED: 'related'
  SIBLING: 'sibling'
  NONE: 'none'
}

export interface EmlRisks {
  REVERSED: 'reversed'
  DOUBLE: 'double'
  BLOCKED: 'blocked'
  PAGE: 'page'
  PROGRAM: 'program'
}

export interface EmlBodyStates {
  SAME: 'same'
  CHANGED: 'changed'
  UNREAD: 'unread'
}

export interface EmlVerdicts {
  PASSED: 'passed'
  FAILED: 'failed'
  OPEN: 'open'
  MISSING: 'missing'
}

export interface EmlFindingIds {
  CUT: 'cut'
  LIMITS: 'limits'
  FROM_MISSING: 'from-missing'
  FROM_NAME: 'from-name'
  FROM_FOREIGN: 'from-foreign'
  DATE_MISSING: 'date-missing'
  ID_MISSING: 'id-missing'
  TWICE: 'twice'
  CHECKS_PASSED: 'checks-passed'
  CHECKS_FAILED: 'checks-failed'
  CHECKS_MIXED: 'checks-mixed'
  CHECKS_MISSING: 'checks-missing'
  LOCAL: 'local'
  SIGNED: 'signed'
  SIGNED_SIBLING: 'signed-sibling'
  SIGNED_OTHER: 'signed-other'
  UNSIGNED: 'unsigned'
  SIGNED_OLD: 'signed-old'
  SIGNED_PARTLY: 'signed-partly'
  BODY_SAME: 'body-same'
  BODY_CHANGED: 'body-changed'
  REPLY_OTHER: 'reply-other'
  ONE_CLICK: 'one-click'
  ONE_CLICK_UNSIGNED: 'one-click-unsigned'
  ONE_CLICK_BROKEN: 'one-click-broken'
  ONE_CLICK_MISSING: 'one-click-missing'
  LEAVE_MISSING: 'leave-missing'
  HTML_ONLY: 'html-only'
  TEXT_ONLY: 'text-only'
  NO_BODY: 'no-body'
  HTML_LARGE: 'html-large'
  LINK_OTHER: 'link-other'
  PICTURES_OUTSIDE: 'pictures-outside'
  PIXEL: 'pixel'
  FILE_RISKY: 'file-risky'
  LINES_LONG: 'lines-long'
  CHARSET_UNKNOWN: 'charset-unknown'
  SEALED: 'sealed'
  SEAL_PACKED: 'seal-packed'
  SEAL_UNCHECKED: 'seal-unchecked'
  BOUNCE: 'bounce'
  MAILBOX: 'mailbox'
}

export interface EmlHeader {
  name: string
  key: string
  value: string
}

export interface EmlHeaders {
  headers: EmlHeader[]
  body: number
  isLong: boolean
}

export interface EmlField {
  value: string
  params: ReadonlyMap<string, string>
}

export interface EmlPiece {
  charset: string
  bytes: SiteToolBytes[]
}

export interface EmlAddress {
  name: string
  address: string
}

export interface EmlMoment {
  at: number
  zone: number | null
}

export interface EmlPart {
  id: string
  type: string
  params: ReadonlyMap<string, string>
  disposition: string
  encoding: string
  given: string
  contentId: string
  from: number
  to: number
  children: EmlPart[]
}

export interface EmlBox {
  bytes: SiteToolBytes
  isPasted: boolean
  isMailbox: boolean
}

export interface EmlSpans {
  spans: EmlSpan[]
  isClosed: boolean
}

export interface EmlReading {
  bytes: SiteToolBytes
  dashes: number[]
  parts: number
  isPasted: boolean
  isCut: boolean
  limits: Set<EmlLimit>
  charsets: Set<string>
}

export interface EmlSpan {
  from: number
  to: number
  first: number
  last: number
}

export interface EmlLines {
  dashes: number[]
  long: number
}

export interface EmlBodies {
  html: string | null
  text: string | null
}

export interface EmlFile {
  id: string
  name: string
  given: string
  type: string
  contentId: string
  bytes: SiteToolBytes
  isPasted: boolean
  isMessage: boolean
  isShown: boolean
  risks: EmlRisk[]
}

export interface EmlClause {
  words: string[]
  notes: string[]
}

export interface EmlHop {
  id: string
  from: string
  ip: string
  by: string
  protocol: string
  isSealed: boolean
  moment: EmlMoment | null
  took: number | null
}

export interface EmlResult {
  method: string
  result: string
  notes: string[]
  values: ReadonlyMap<string, string>
}

export interface EmlResults {
  server: string
  results: EmlResult[]
}

export interface EmlSignature {
  domain: string
  selector: string
  algorithm: string
  canon: string
  hash: string
  length: number | null
  covers: string[]
  alignment: EmlAlignment
}

export interface EmlLeave {
  web: string[]
  mail: string[]
  isOneClick: boolean
}

export interface EmlMessage {
  bytes: SiteToolBytes
  body: number
  isPasted: boolean
  headers: EmlHeader[]
  subject: string
  from: EmlAddress[]
  sender: EmlAddress[]
  replyTo: EmlAddress[]
  to: EmlAddress[]
  cc: EmlAddress[]
  bcc: EmlAddress[]
  envelope: string
  moment: EmlMoment | null
  messageId: string
  html: string | null
  text: string | null
  files: EmlFile[]
  hops: EmlHop[]
  checks: EmlResults[]
  signatures: EmlSignature[]
  leave: EmlLeave | null
  seal: EmlSealKind | null
  isBounce: boolean
  isCut: boolean
  isMailbox: boolean
  longLines: number
  limits: EmlLimit[]
  charsets: string[]
}

export interface EmlRead {
  error: EmlError | null
  message: EmlMessage | null
}

export interface EmlValues {
  count: string
  domain: string
  other: string
  name: string
  names: string
  size: string
  list: string
}

export interface EmlFinding {
  id: EmlFindingId
  kind: SiteToolFindingKind
  values: EmlValues
}

export interface EmlFindingText {
  title: (values: EmlValues) => string
  line?: (values: EmlValues) => string
}

export interface EmlBodyCheck {
  domain: string
  state: EmlBodyState
}

export interface EmlReport {
  message: EmlMessage
  scan: HtmlEmailScan | null
  blocked: number
  findings: EmlFinding[]
}

export interface EmlDomainLetters {
  domain: string
  isForeign: boolean
  isMixed: boolean
}
