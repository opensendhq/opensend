import type {
  DmarcAdviceIds,
  DmarcCheckStates,
  DmarcDispositions,
  DmarcFileErrors,
  DmarcForms,
  DmarcRowKinds,
} from '@/types/interfaces/dmarc-report'
import type { DmarcDisposition, DmarcFileError } from '@/types/types/dmarc-report'
import type { XmlError } from '@/types/types/plain-xml'

export const DMARC_FORMS: DmarcForms = {
  RFC7489: 'rfc7489',
  RFC9990: 'rfc9990',
}

export const DMARC_DISPOSITIONS: DmarcDispositions = {
  NONE: 'none',
  QUARANTINE: 'quarantine',
  REJECT: 'reject',
}

export const DMARC_CHECK_STATES: DmarcCheckStates = {
  ALIGNED: 'aligned',
  OTHER_DOMAIN: 'other-domain',
  FAILED: 'failed',
  ABSENT: 'absent',
}

export const DMARC_ROW_KINDS: DmarcRowKinds = {
  BOTH: 'both',
  DKIM_ONLY: 'dkim-only',
  SPF_ONLY: 'spf-only',
  UNALIGNED: 'unaligned',
  CHANGED: 'changed',
  NEITHER: 'neither',
}

export const DMARC_ADVICE_IDS: DmarcAdviceIds = {
  UNREAD: 'unread',
  NONE_CLEAN: 'none-clean',
  NONE_FAILING: 'none-failing',
  QUARANTINE_CLEAN: 'quarantine-clean',
  QUARANTINE_FAILING: 'quarantine-failing',
  REJECT_CLEAN: 'reject-clean',
  REJECT_FAILING: 'reject-failing',
}

export const DMARC_FILE_ERRORS: DmarcFileErrors = {
  EMPTY: 'empty',
  TOO_BIG: 'too-big',
  UNPACKS_TOO_BIG: 'unpacks-too-big',
  TOO_MANY: 'too-many',
  DAMAGED: 'damaged',
  LOCKED: 'locked',
  ZIP_KIND: 'zip-kind',
  ZIP_WITHOUT: 'zip-without',
  EMAIL_WITHOUT: 'email-without',
  NOT_A_REPORT: 'not-a-report',
  OTHER_XML: 'other-xml',
  FAILURE_REPORT: 'failure-report',
  TLS_REPORT: 'tls-report',
  CUT_OFF: 'cut-off',
  BROKEN: 'broken',
  ENTITIES: 'entities',
  UNREADABLE: 'unreadable',
}

export const DMARC_XML_ERRORS: Record<XmlError, DmarcFileError> = {
  empty: DMARC_FILE_ERRORS.EMPTY,
  'not-xml': DMARC_FILE_ERRORS.NOT_A_REPORT,
  doctype: DMARC_FILE_ERRORS.ENTITIES,
  entity: DMARC_FILE_ERRORS.ENTITIES,
  broken: DMARC_FILE_ERRORS.BROKEN,
  'cut-off': DMARC_FILE_ERRORS.CUT_OFF,
  'too-deep': DMARC_FILE_ERRORS.OTHER_XML,
}

export const DMARC_MAX_MEGABYTES: number = 50

export const DMARC_MAX_BYTES: number = DMARC_MAX_MEGABYTES * 1024 * 1024

export const DMARC_MAX_FILES: number = 500

export const DMARC_MAX_NESTING: number = 3

export const DMARC_PIECE_BYTES: number = 16 * 1024

export const DMARC_GZIP_FORMAT: CompressionFormat = 'gzip'

export const DMARC_DEFLATE_FORMAT: CompressionFormat = 'deflate-raw'

export const DMARC_GZIP_MAGIC: number[] = [0x1f, 0x8b]

export const DMARC_ZIP_MAGIC: number[] = [0x50, 0x4b, 0x03, 0x04]

export const DMARC_ZIP_EMPTY_MAGIC: number[] = [0x50, 0x4b, 0x05, 0x06]

export const DMARC_ZIP_END_SIGNATURE: number = 0x06054b50

export const DMARC_ZIP_ENTRY_SIGNATURE: number = 0x02014b50

export const DMARC_ZIP_FILE_SIGNATURE: number = 0x04034b50

export const DMARC_ZIP_END_BYTES: number = 22

export const DMARC_ZIP_ENTRY_BYTES: number = 46

export const DMARC_ZIP_FILE_BYTES: number = 30

export const DMARC_ZIP_COMMENT_BYTES: number = 0xffff

export const DMARC_ZIP_LARGE_COUNT: number = 0xffff

export const DMARC_ZIP_LARGE_SIZE: number = 0xffffffff

export const DMARC_ZIP_STORED: number = 0

export const DMARC_ZIP_DEFLATED: number = 8

export const DMARC_ZIP_LOCKED_FLAG: number = 1

export const DMARC_ZIP_HIDDEN: RegExp = /(?:^|\/)(?:\.|__MACOSX\/)/

export const DMARC_ZIP_REPORT: RegExp = /(?:\.(?:xml|gz|zip|eml)|(?:^|\/)[^./]+)$/i

export const DMARC_ENCODING: RegExp =
  /^\uFEFF?\s{0,9}<\?xml\b[^>]{0,200}?\bencoding\s{0,9}=\s{0,9}["']([\w.:-]{1,40})["']/

export const DMARC_ENCODING_REACH: number = 300

export const DMARC_PLAIN_ENCODING: string = 'utf-8'

export const DMARC_WIDE_ENCODINGS: ReadonlyMap<number, string> = new Map([
  [0xfffe, 'utf-16le'],
  [0xfeff, 'utf-16be'],
])

export const DMARC_EMAIL_HEAD: RegExp =
  /^(?:received|return-path|delivered-to|from|to|subject|date|mime-version|content-type|message-id|dkim-signature|authentication-results|x-[\w-]+|arc-[\w-]+):/i

export const DMARC_EMAIL_MAILBOX_LINE: string = 'From '

export const DMARC_EMAIL_KIND_HEADER: string = 'content-type:'

export const DMARC_EMAIL_ENCODING_HEADER: string = 'content-transfer-encoding:'

export const DMARC_EMAIL_BOUNDARY: string = '--'

export const DMARC_EMAIL_BASE64: string = 'base64'

export const DMARC_EMAIL_QUOTED: string = 'quoted-printable'

export const DMARC_EMAIL_MESSAGE: string = 'message/rfc822'

export const DMARC_EMAIL_FAILURE: string = 'message/feedback-report'

export const DMARC_EMAIL_XML: RegExp = /^(?:text|application)\/(?:[\w.-]+\+)?xml\b/

export const DMARC_EMAIL_PROSE: RegExp = /^(?:text\/(?:plain|html)|image\/|multipart\/)/

export const DMARC_QUOTED_BREAK: RegExp = /=\n/g

export const DMARC_QUOTED_BYTE: RegExp = /=([\dA-F]{2})/gi

export const DMARC_TLS_REPORT: RegExp = /^\{[^]{0,400}?"(?:organization-name|policies|report-id)"/

export const DMARC_ROOT: string = 'feedback'

export const DMARC_NEW_SPACE: string = 'urn:ietf:params:xml:ns:dmarc-2.0'

export const DMARC_SPACES: ReadonlySet<string> = new Set([
  '',
  'http://dmarc.org/dmarc-xml/0.1',
  DMARC_NEW_SPACE,
])

export const DMARC_PASS: string = 'pass'

export const DMARC_NO_RESULT: string = 'none'

export const DMARC_TEST_MODE: string = 'y'

export const DMARC_WHOLE_PERCENT: string = '100'

export const DMARC_TEXT_MAX: number = 255

export const DMARC_TEXT_CUT: string = '…'

export const DMARC_MAX_SIGNATURES: number = 100

export const DMARC_COUNT: RegExp = /^\d{1,12}$/

export const DMARC_MOMENT: RegExp = /^\d{1,13}$/

export const DMARC_MILLISECONDS_FROM: number = 100_000_000_000

export const DMARC_DAY_SECONDS: number = 86_400

export const DMARC_MAX_DAYS: number = 400

export const DMARC_LAST_DOT: RegExp = /\.$/

export const DMARC_KEY_SEPARATOR: string = '\n'

export const DMARC_STRICT_DISPOSITIONS: ReadonlyMap<string, DmarcDisposition> = new Map([
  [DMARC_DISPOSITIONS.QUARANTINE, DMARC_DISPOSITIONS.QUARANTINE],
  [DMARC_DISPOSITIONS.REJECT, DMARC_DISPOSITIONS.REJECT],
])
