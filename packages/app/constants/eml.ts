import type {
  EmlAlignments,
  EmlBodyStates,
  EmlErrors,
  EmlFindingIds,
  EmlLimits,
  EmlRisks,
  EmlSealKinds,
  EmlValues,
  EmlVerdicts,
} from '@/types/interfaces/eml'
import type { SiteToolFindingKind } from '@/types/types/site-tools'
import { SITE_TOOL_FINDING_KINDS } from '@/constants/site-tools'
import type { EmlAlignment } from '@/types/types/eml'

export const EML_MOST: number = 26_214_400

export const EML_PARTS_MOST: number = 500

export const EML_DEPTH_MOST: number = 10

export const EML_HEADERS_MOST: number = 2000

export const EML_VALUE_MOST: number = 65_536

export const EML_PARAMS_MOST: number = 200

export const EML_ADDRESSES_MOST: number = 1000

export const EML_LINE_MOST: number = 998

export const EML_TEXT_MOST: number = 2_097_152

export const EML_HOPS_MOST: number = 100

export const EML_SIGNATURES_MOST: number = 20

export const EML_REPEATS_MOST: number = 20

export const EML_DATE_MOST: number = 120

export const EML_ERRORS: EmlErrors = {
  EMPTY: 'empty',
  TOO_LARGE: 'too-large',
  OUTLOOK: 'outlook',
  HTML: 'html',
  NOT_A_MESSAGE: 'not-a-message',
  UNREADABLE: 'unreadable',
}

export const EML_LIMITS: EmlLimits = {
  PARTS: 'parts',
  DEPTH: 'depth',
  HEADERS: 'headers',
  TEXT: 'text',
}

export const EML_SEAL_KINDS: EmlSealKinds = {
  SMIME_SEALED: 'smime-sealed',
  SMIME_PACKED: 'smime-packed',
  SMIME_SIGNED: 'smime-signed',
  PGP_SEALED: 'pgp-sealed',
  PGP_SIGNED: 'pgp-signed',
}

export const EML_ALIGNMENTS: EmlAlignments = {
  SAME: 'same',
  RELATED: 'related',
  SIBLING: 'sibling',
  NONE: 'none',
}

export const EML_ALIGNMENT_ORDER: EmlAlignment[] = [
  EML_ALIGNMENTS.SAME,
  EML_ALIGNMENTS.RELATED,
  EML_ALIGNMENTS.SIBLING,
  EML_ALIGNMENTS.NONE,
]

export const EML_RISKS: EmlRisks = {
  REVERSED: 'reversed',
  DOUBLE: 'double',
  BLOCKED: 'blocked',
  PAGE: 'page',
  PROGRAM: 'program',
}

export const EML_BODY_STATES: EmlBodyStates = {
  SAME: 'same',
  CHANGED: 'changed',
  UNREAD: 'unread',
}

export const EML_VERDICTS: EmlVerdicts = {
  PASSED: 'passed',
  FAILED: 'failed',
  OPEN: 'open',
  MISSING: 'missing',
}

export const EML_FINDING_IDS: EmlFindingIds = {
  CUT: 'cut',
  LIMITS: 'limits',
  FROM_MISSING: 'from-missing',
  FROM_NAME: 'from-name',
  FROM_FOREIGN: 'from-foreign',
  DATE_MISSING: 'date-missing',
  ID_MISSING: 'id-missing',
  TWICE: 'twice',
  CHECKS_PASSED: 'checks-passed',
  CHECKS_FAILED: 'checks-failed',
  CHECKS_MIXED: 'checks-mixed',
  CHECKS_MISSING: 'checks-missing',
  LOCAL: 'local',
  SIGNED: 'signed',
  SIGNED_SIBLING: 'signed-sibling',
  SIGNED_OTHER: 'signed-other',
  UNSIGNED: 'unsigned',
  SIGNED_OLD: 'signed-old',
  SIGNED_PARTLY: 'signed-partly',
  BODY_SAME: 'body-same',
  BODY_CHANGED: 'body-changed',
  REPLY_OTHER: 'reply-other',
  ONE_CLICK: 'one-click',
  ONE_CLICK_UNSIGNED: 'one-click-unsigned',
  ONE_CLICK_BROKEN: 'one-click-broken',
  ONE_CLICK_MISSING: 'one-click-missing',
  LEAVE_MISSING: 'leave-missing',
  HTML_ONLY: 'html-only',
  TEXT_ONLY: 'text-only',
  NO_BODY: 'no-body',
  HTML_LARGE: 'html-large',
  LINK_OTHER: 'link-other',
  PICTURES_OUTSIDE: 'pictures-outside',
  PIXEL: 'pixel',
  FILE_RISKY: 'file-risky',
  LINES_LONG: 'lines-long',
  CHARSET_UNKNOWN: 'charset-unknown',
  SEALED: 'sealed',
  SEAL_PACKED: 'seal-packed',
  SEAL_UNCHECKED: 'seal-unchecked',
  BOUNCE: 'bounce',
  MAILBOX: 'mailbox',
}

export const EML_NO_VALUES: EmlValues = {
  count: '',
  domain: '',
  other: '',
  name: '',
  names: '',
  size: '',
  list: '',
}

export const EML_KIND_ORDER: SiteToolFindingKind[] = [
  SITE_TOOL_FINDING_KINDS.BAD,
  SITE_TOOL_FINDING_KINDS.WARN,
  SITE_TOOL_FINDING_KINDS.GOOD,
  SITE_TOOL_FINDING_KINDS.INFO,
]

export const EML_BASE64_ALPHABET: string =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

export const EML_HEX_DIGITS: string = '0123456789abcdef'

export const EML_TEXT_MARK: number[] = [0xef, 0xbb, 0xbf]

export const EML_OUTLOOK_MARK: number[] = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]

export const EML_PROGRAM_MARK: number[] = [0x4d, 0x5a]

export const EML_PROGRAM_SIGN: number[] = [0x50, 0x45, 0, 0]

export const EML_PROGRAM_POINTER: number = 0x3c

export const EML_LOOK_BYTES: number = 4096

export const EML_BLANK_BYTES: ReadonlySet<number> = new Set([9, 10, 13, 32])

export const EML_BOX_NEXT: RegExp =
  /^From \S{1,320}\s{1,5}(?:\w{3}\s{1,3}){2}\d{1,2}\s\d{1,2}:\d{2}/

export const EML_BOX_LINE_MOST: number = 512

export const EML_BOX_FIRST: RegExp = /^>?From (?! {0,80}:)/

export const EML_BOX_START: number[] = [0x46, 0x72, 0x6f, 0x6d, 0x20]

export const EML_COUNT_LINE: RegExp = /^(\d{1,10})[ \t\r]{0,20}\n/

export const EML_UTF16_MARKS: number[][] = [
  [0xff, 0xfe],
  [0xfe, 0xff],
]

export const EML_HTML_LOOK: RegExp =
  /^\s{0,200}<(?:!doctype|!--|html|head|body|table|div|p|meta)\b/i

export const EML_KNOWN_HEADERS: ReadonlySet<string> = new Set([
  'arc-seal',
  'authentication-results',
  'bcc',
  'cc',
  'content-disposition',
  'content-transfer-encoding',
  'content-type',
  'date',
  'delivered-to',
  'dkim-signature',
  'from',
  'in-reply-to',
  'list-unsubscribe',
  'message-id',
  'mime-version',
  'received',
  'received-spf',
  'reply-to',
  'return-path',
  'sender',
  'subject',
  'to',
  'x-mailer',
  'x-original-to',
])

export const EML_SINGLE_HEADERS: string[] = [
  'from',
  'sender',
  'reply-to',
  'to',
  'cc',
  'bcc',
  'subject',
  'date',
  'message-id',
  'in-reply-to',
  'references',
]

export const EML_FOLD: RegExp = /\r?\n(?=[\t ])/g

export const EML_ENCODED_WORD: RegExp =
  /=\?([^\s?*]{1,60})(?:\*[^\s?]{1,20})?\?([bq])\?([^?]*)\?=/gi

export const EML_ENCODED_MARK: string = '=?'

export const EML_HEADER_NAME: RegExp = /^[!-9;-~]+$/

export const EML_HEADER_NAME_MOST: number = 200

export const EML_BLANK: RegExp = /^\s*$/

export const EML_BLANKS: RegExp = /\s+/g

export const EML_HIDDEN_LETTERS: RegExp =
  /(?![\t\n\r])[\p{Cc}\u061c\u200b\u200e\u200f\u2028-\u202e\u2060\u2066-\u2069\ufeff]/gu

export const EML_REVERSING_LETTERS: RegExp = /[\u202a-\u202e\u2066-\u2069\u200f\u061c]/

export const EML_PARAM_NAME: RegExp = /^([^*]+)(?:\*(\d{1,4}))?(\*)?$/

export const EML_EXTENDED_VALUE: RegExp = /^([^']{0,60})'[^']{0,60}'/

export const EML_QUOTED_PAIR: RegExp = /\\(.)/gs

export const EML_TEXT_TYPE: string = 'text/plain'

export const EML_HTML_TYPE: string = 'text/html'

export const EML_MESSAGE_TYPE: string = 'message/rfc822'

export const EML_MESSAGE_TYPES: string[] = [EML_MESSAGE_TYPE, 'message/global']

export const EML_DIGEST_TYPE: string = 'multipart/digest'

export const EML_CHOICE_TYPE: string = 'multipart/alternative'

export const EML_REPORT_TYPE: string = 'multipart/report'

export const EML_REPORT_BOUNCE: string = 'delivery-status'

export const EML_SIGNED_TYPE: string = 'multipart/signed'

export const EML_SEALED_TYPE: string = 'multipart/encrypted'

export const EML_SMIME_TYPES: string[] = ['application/pkcs7-mime', 'application/x-pkcs7-mime']

export const EML_SMIME_KIND: string = 'smime-type'

export const EML_SMIME_SIGNED: string = 'signed-data'

export const EML_SMIME_SEALED: RegExp = /enveloped-data$/i

export const EML_SMIME_WORD: string = 'pkcs7'

export const EML_PGP_WORD: string = 'pgp'

export const EML_PGP_TEXT: string = '-----BEGIN PGP MESSAGE-----'

export const EML_PGP_SIGNED_TEXT: string = '-----BEGIN PGP SIGNED MESSAGE-----'

export const EML_PARTS_PREFIX: string = 'multipart/'

export const EML_TYPE: RegExp = /^[\w!#$&^.+-]{1,80}\/[\w!#$&^.+-]{1,100}$/

export const EML_ATTACHMENT: string = 'attachment'

export const EML_BASE64: string = 'base64'

export const EML_QUOTED: string = 'quoted-printable'

export const EML_FLOWED: string = 'flowed'

export const EML_YES: string = 'yes'

export const EML_SIGNATURE_LINE: string = '-- '

export const EML_QUOTE_DEPTH: RegExp = /^>*/

export const EML_LINE_ENDS: RegExp = /\r\n?/g

export const EML_ONE_CLICK: string = 'list-unsubscribe=one-click'

export const EML_LEAVE_ADDRESS: RegExp = /<([^<>]{1,4000})>/g

export const EML_SECURE_WEB: RegExp = /^https:\/\//i

export const EML_MAIL_ADDRESS: RegExp = /^mailto:/i

export const EML_LEAVE_HEADERS: string[] = ['list-unsubscribe', 'list-unsubscribe-post']

export const EML_DATE: RegExp =
  /^(?:[a-z]{3,9}\.?\s{0,5},?\s{0,5})?(\d{1,2})[\s-]{1,5}([a-z]{3})[a-z]{0,6}[\s-]{1,5}(\d{2,4})\s{1,5}(\d{1,2})\s{0,5}:\s{0,5}(\d{2})(?:\s{0,5}:\s{0,5}(\d{2})(?:[.,]\d{1,9})?)?(?:\s{0,5}((?:gmt|utc?)?[+-]\d{1,2}:?(?:\d{2})?|[a-z]{1,5})(?![\w:]))?/i

export const EML_ZONE_MARK: RegExp = /^[a-z]+(?=[+-])|:/gi

export const EML_ADDRESS_MARK: RegExp = / ?([@.]) ?/g

export const EML_ADDRESS_BREAKS: string = ',;:'

export const EML_ROUTE: RegExp = /^[\s,]*@(?:[^:[]|\[[^\]]*\])*:/

export const EML_DOMAIN_MOST: number = 255

export const EML_DOMAIN_ENDING: RegExp = /[.>\s]+$/

export const EML_MONTHS: string[] = [
  'jan',
  'feb',
  'mar',
  'apr',
  'may',
  'jun',
  'jul',
  'aug',
  'sep',
  'oct',
  'nov',
  'dec',
]

export const EML_ZONES: ReadonlyMap<string, number> = new Map([
  ['ut', 0],
  ['utc', 0],
  ['gmt', 0],
  ['z', 0],
  ['est', -300],
  ['edt', -240],
  ['cst', -360],
  ['cdt', -300],
  ['mst', -420],
  ['mdt', -360],
  ['pst', -480],
  ['pdt', -420],
])

export const EML_ZONE_UNKNOWN: string = '-0000'

export const EML_HOP_WORDS: ReadonlySet<string> = new Set([
  'from',
  'by',
  'via',
  'with',
  'id',
  'for',
])

export const EML_IP_PREFIX: RegExp = /^ipv6:/i

export const EML_IP_BREAKS: RegExp = /[\s()[\]<>,;=]+/

export const EML_IP4: RegExp = /^(?:\d{1,3}\.){3}\d{1,3}$/

export const EML_IP6: RegExp =
  /^(?=[^:]{0,4}:[^:]{0,4}:)[\da-f:]{2,39}(?:(?:\d{1,3}\.){3}\d{1,3})?$/i

export const EML_SEALED_PROTOCOL: RegExp = /^(?:utf8)?(?:e?smtp|lmtp)sa?$/i

export const EML_SEALED_NOTE: RegExp = /\btls(?:v?[\d._]{1,6})?\b|\bversion=tls/i

export const EML_RESULT: RegExp =
  /^([a-z][\w-]{0,40})(?:\s{0,5}\/\s{0,5}\d{1,3})?\s{0,5}=\s{0,5}([a-z]\w{0,40})/i

export const EML_RESULT_VALUE: RegExp =
  /(?:^|\s)([a-z]\w{0,20}(?:\.[\w-]{1,40})?)\s{0,5}=\s{0,5}("[^"]{0,500}"|[^\s;]{1,500})/gi

export const EML_SERVER: RegExp = /^("[^"]{1,300}"|[^\s;=]{1,300})(?:\s{1,5}\d{1,3})?$/

export const EML_OLD_ALGORITHM: string = 'rsa-sha1'

export const EML_SHA256_ENDING: string = '-sha256'

export const EML_DIGEST: string = 'SHA-256'

export const EML_RELAXED: string = 'relaxed'

export const EML_COUNT: RegExp = /^\d{1,76}$/

export const EML_ADDRESS_IN_NAME: RegExp =
  /[^\s@<>"'(),;:]{1,64}@([a-z\d-]{1,63}(?:\.[a-z\d-]{1,63}){1,8})/i

export const EML_ID_MARKS: RegExp = /^<|>$/g

export const EML_PICTURE_CID: RegExp = /([=(]\s{0,3}["']?\s{0,3})cid:([^"'\s<>)]{1,250})/gi

export const EML_PICTURE_TYPE: RegExp = /^image\/[\w.+-]{1,60}$/

export const EML_SPF: string = 'spf'

export const EML_DKIM: string = 'dkim'

export const EML_DMARC: string = 'dmarc'

export const EML_PASS: string = 'pass'

export const EML_FAIL: string = 'fail'

export const EML_CHECKS_NAMED: string[] = [EML_SPF, EML_DKIM, EML_DMARC]

export const EML_RESULT_DOMAINS: ReadonlyMap<string, string[]> = new Map([
  [EML_SPF, ['smtp.mailfrom', 'smtp.mail', 'smtp.helo']],
  [EML_DKIM, ['header.d', 'header.i']],
  [EML_DMARC, ['header.from', 'from']],
])

export const EML_LISTED_MOST: number = 3

export const EML_PIXEL: RegExp = /^\s{0,5}0{0,3}[01](?:\.0{1,3})?\s{0,5}(?:px)?\s{0,5}$/i
