import { KIB, MIB } from '#api/constants/images'
import type { DashboardMimeHeaderNames } from '#api/types/interfaces/dashboard-mime'

export const DASHBOARD_MIME_HEADER_NAMES: DashboardMimeHeaderNames = {
  TYPE: 'content-type',
  DISPOSITION: 'content-disposition',
  ID: 'content-id',
}

export const DASHBOARD_MIME_LINE_PIECE: number = 256 * KIB

export const DASHBOARD_MIME_BODY_LINE_KEPT: number = KIB

export const DASHBOARD_MIME_HEADERS_MAX: number = 2 * MIB

export const DASHBOARD_MIME_NODES_MAX: number = 5000

export const DASHBOARD_MIME_DEPTH_MAX: number = 256

export const DASHBOARD_MIME_CONTENT_ID_MAX: number = 998

export const DASHBOARD_MIME_LF: number = 10

export const DASHBOARD_MIME_CR: number = 13

export const DASHBOARD_MIME_HYPHEN: number = 45

export const DASHBOARD_MIME_SPACE: number = 32

export const DASHBOARD_MIME_TAB: number = 9

export const DASHBOARD_MIME_TEXT_TYPES: readonly string[] = ['text/plain', 'text/html']

export const DASHBOARD_MIME_DEFAULT_TYPE: string = 'text/plain'

export const DASHBOARD_MIME_DIGEST_TYPE: string = 'message/rfc822'

export const DASHBOARD_MIME_DIGEST: string = 'digest'

export const DASHBOARD_MIME_ATTACHMENT: string = 'attachment'

export const DASHBOARD_MIME_MULTIPART: RegExp = /^multipart\//i

export const DASHBOARD_MIME_FOLDED: RegExp = /^[ \t]/

export const DASHBOARD_MIME_BLANK_END: RegExp = /[ \t]$/

export const DASHBOARD_MIME_ANGLES: RegExp = /^<\s*|\s*>$/g

export const DASHBOARD_MIME_ENCODED_WORD: string = '=?'

export const DASHBOARD_MIME_PLAIN: RegExp = /^[\x20-\x7e]*$/

export const DASHBOARD_MIME_STAR: string = '*'

export const DASHBOARD_MIME_PARAM_SEPARATOR: string = ';'

export const DASHBOARD_MIME_PARAM_EQUALS: string = '='

export const DASHBOARD_MIME_HEADER_SEPARATOR: string = ':'

export const DASHBOARD_MIME_SLASH: string = '/'

export const DASHBOARD_MIME_QUOTE: string = '"'

export const DASHBOARD_MIME_ESCAPE: string = '\\'

export const DASHBOARD_MIME_COMMENT_OPEN: string = '('

export const DASHBOARD_MIME_COMMENT_CLOSE: string = ')'

export const DASHBOARD_MIME_FILENAME: string = 'filename'

export const DASHBOARD_MIME_NAME: string = 'name'

export const DASHBOARD_MIME_BOUNDARY: string = 'boundary'
