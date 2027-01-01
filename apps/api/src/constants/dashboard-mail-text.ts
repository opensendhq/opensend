export const DASHBOARD_HTML_OPEN: string = '<'

export const DASHBOARD_HTML_CLOSE: string = '>'

export const DASHBOARD_HTML_COMMENT: string = '<!--'

export const DASHBOARD_HTML_COMMENT_END: string = '-->'

export const DASHBOARD_HTML_MARKUP: RegExp = /^<[!?]/

export const DASHBOARD_HTML_TAG: RegExp = /^<(\/?)([a-z][a-z0-9]{0,20})/i

export const DASHBOARD_HTML_TAG_PIECE: number = 24

export const DASHBOARD_HTML_HIDDEN: readonly string[] = [
  'style',
  'script',
  'title',
  'template',
  'svg',
]

export const DASHBOARD_HTML_BLOCKS: readonly string[] = [
  'address',
  'article',
  'aside',
  'blockquote',
  'br',
  'center',
  'dd',
  'div',
  'dl',
  'dt',
  'fieldset',
  'figcaption',
  'figure',
  'footer',
  'form',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'hr',
  'li',
  'main',
  'nav',
  'ol',
  'p',
  'pre',
  'section',
  'table',
  'tbody',
  'tfoot',
  'thead',
  'tr',
  'ul',
]

export const DASHBOARD_HTML_CELLS: readonly string[] = ['td', 'th']

export const DASHBOARD_HTML_ENTITY: RegExp = /&(?:#(\d{1,7})|#x([0-9a-f]{1,6})|([a-z][a-z0-9]{1,8}));/gi

export const DASHBOARD_HTML_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ensp: ' ',
  emsp: ' ',
  thinsp: ' ',
  zwnj: '',
  zwj: '',
  shy: '',
  copy: '\u00A9',
  reg: '\u00AE',
  trade: '\u2122',
  euro: '\u20AC',
  pound: '\u00A3',
  yen: '\u00A5',
  cent: '\u00A2',
  sect: '\u00A7',
  deg: '\u00B0',
  middot: '\u00B7',
  bull: '\u2022',
  hellip: '\u2026',
  ndash: '\u2013',
  mdash: '\u2014',
  lsquo: '\u2018',
  rsquo: '\u2019',
  ldquo: '\u201C',
  rdquo: '\u201D',
  laquo: '\u00AB',
  raquo: '\u00BB',
  times: '\u00D7',
  larr: '\u2190',
  rarr: '\u2192',
  auml: '\u00E4',
  ouml: '\u00F6',
  uuml: '\u00FC',
  szlig: '\u00DF',
  eacute: '\u00E9',
  egrave: '\u00E8',
  agrave: '\u00E0',
  ccedil: '\u00E7',
  ntilde: '\u00F1',
}

export const DASHBOARD_CODE_POINT_MAX: number = 0x10_ff_ff

export const DASHBOARD_SURROGATE_FIRST: number = 0xd8_00

export const DASHBOARD_SURROGATE_LAST: number = 0xdf_ff

export const DASHBOARD_HALF_LETTER: RegExp = /[\uD800-\uDBFF]$/

export const DASHBOARD_TEXT_UNSEEN: RegExp =
  /\u00AD|\u034F|\u061C|\u180E|\u200B|\u200C|\u200E|\u200F|[\u202A-\u202E]|[\u2060-\u206F]|\uFEFF/g

export const DASHBOARD_TEXT_LINES: RegExp = /\r\n|\r|\n/

export const DASHBOARD_TEXT_QUOTED: RegExp = /^\s{0,3}>/

export const DASHBOARD_TEXT_QUOTE_MARK: RegExp = /^\s{0,3}(?:>\s?)+/

export const DASHBOARD_TEXT_DIVIDED: RegExp =
  /^\s{0,3}(?:-{2,}\s{0,3}(?:original|forwarded|urspr|message|mensaje|begin)|_{8,}\s{0,3}$)/i

export const DASHBOARD_TEXT_INTRO_END: string = ':'

export const DASHBOARD_TEXT_INTRO_LINES: number = 3

export const DASHBOARD_HTML_QUOTED: RegExp = /<blockquote|class="gmail_quote|id="divRplyFwdMsg/i

export const DASHBOARD_HTML_QUOTE_END: RegExp = /<\/blockquote[^>]{0,20}>/i

export const DASHBOARD_ENCODED_WORD: RegExp =
  /=\?([\w-]{1,40})(?:\*[\w-]{1,20})?\?([bq])\?([^?\s]{0,500})\?=/gi

export const DASHBOARD_ENCODED_JOIN: RegExp = /(\?=)[ \t\r\n]{1,80}(?==\?)/g

export const DASHBOARD_ENCODED_BASE64: string = 'b'

export const DASHBOARD_ENCODED_BLANK: RegExp = /_/g

export const DASHBOARD_ENCODED_BYTE: RegExp = /=([0-9A-F]{2})/gi

export const DASHBOARD_PERSON_NAME_MAX: number = 200

export const DASHBOARD_PERSON_NAME_DROPPED: RegExp = /[\p{Cc}<>"]/gu

export const DASHBOARD_PERSON_NAME_ADDRESSED: RegExp = /\S[@\uFE6B\uFF20]\S/

export const DASHBOARD_HEADER_FOLD: RegExp = /^[ \t]/

export const DASHBOARD_HEADER_LINES: RegExp = /\r?\n/

export const DASHBOARD_TEXT_BLANKS: RegExp = /\s+/g

export const DASHBOARD_TEXT_LINK_DRESS: RegExp = /^https?:\/\/(?:www\.)?|\/$/gi
