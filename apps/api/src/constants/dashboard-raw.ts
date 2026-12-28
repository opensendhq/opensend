import { MIB } from '#api/constants/images'

export const DASHBOARD_RAW_MAX_BYTES: number = 10 * MIB

export const DASHBOARD_RAW_KEY: string = '-raw'

export const DASHBOARD_RAW_LANES: number = 4

export const DASHBOARD_RAW_MISSING_STATUSES: readonly number[] = [404, 405]

export const DASHBOARD_RAW_LINE_END: string = '\r\n'

export const DASHBOARD_RAW_LINE: number = 76

export const DASHBOARD_RAW_EQUALS: number = 61

export const DASHBOARD_RAW_DELETE: number = 127

export const DASHBOARD_RAW_LINE_BREAKS: RegExp = /\r\n|\r|\n/

export const DASHBOARD_RAW_BASE64_LINES: RegExp = /.{1,76}/g

export const DASHBOARD_RAW_BASE64_GROUP: number = 4

export const DASHBOARD_RAW_WORD_BYTES: number = 45

export const DASHBOARD_RAW_WORD_START: string = '=?UTF-8?B?'

export const DASHBOARD_RAW_WORD_END: string = '?='

export const DASHBOARD_RAW_PLAIN: RegExp = /^[\x20-\x7e]*$/

export const DASHBOARD_RAW_ASCII: RegExp = /^[\t\r\n\x20-\x7e]*$/

export const DASHBOARD_RAW_ATOMS: RegExp = /^[A-Za-z0-9!#$%&'*+\-/=?^_`{|}~ ]+$/

export const DASHBOARD_RAW_QUOTED: RegExp = /["\\]/g

export const DASHBOARD_RAW_UNQUOTED: RegExp = /\\(.)/g

export const DASHBOARD_RAW_NAMED: RegExp = /^([^<]*)<([^<>]+)>$/

export const DASHBOARD_RAW_TYPE_SHAPE: RegExp = /^[A-Za-z0-9!#$&^_.+-]+\/[A-Za-z0-9!#$&^_.+-]+$/

export const DASHBOARD_RAW_WHOLE_TYPES: RegExp = /^(?:message|multipart)\//i

export const DASHBOARD_RAW_EXTENSION: RegExp = /\.([A-Za-z0-9]{1,8})$/

export const DASHBOARD_RAW_VALUE_PIECES: RegExp = /(?:%[0-9A-F]{2}|[^%]){1,60}/g

export const DASHBOARD_RAW_VALUE_KEPT: RegExp = /['()*]/g

export const DASHBOARD_RAW_BOUNDARY: string = '=_'

export const DASHBOARD_RAW_MIXED: string = 'mixed'

export const DASHBOARD_RAW_RELATED: string = 'related'

export const DASHBOARD_RAW_ALTERNATIVE: string = 'alternative'

export const DASHBOARD_RAW_OWN_HEADERS: readonly string[] = [
  'from',
  'sender',
  'to',
  'cc',
  'bcc',
  'reply-to',
  'subject',
  'date',
  'message-id',
  'mime-version',
  'return-path',
  'received',
  'dkim-signature',
  'authentication-results',
  'x-mail-stream',
]

export const DASHBOARD_RAW_OWN_PREFIXES: readonly string[] = ['content-', 'arc-', 'resent-']

export const DASHBOARD_FILE_TYPES: Record<string, string> = {
  avif: 'image/avif',
  bmp: 'image/bmp',
  csv: 'text/csv',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  gif: 'image/gif',
  gz: 'application/gzip',
  heic: 'image/heic',
  htm: 'text/html',
  html: 'text/html',
  ics: 'text/calendar',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  json: 'application/json',
  md: 'text/markdown',
  mov: 'video/quicktime',
  mp3: 'audio/mpeg',
  mp4: 'video/mp4',
  odt: 'application/vnd.oasis.opendocument.text',
  pdf: 'application/pdf',
  png: 'image/png',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  rtf: 'application/rtf',
  svg: 'image/svg+xml',
  tif: 'image/tiff',
  tiff: 'image/tiff',
  txt: 'text/plain',
  vcf: 'text/vcard',
  wav: 'audio/wav',
  webp: 'image/webp',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  xml: 'application/xml',
  zip: 'application/zip',
}
