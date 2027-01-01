import type {
  CssMistakeKinds,
  CssRuleKinds,
  HtmlEmailCheckIds,
  HtmlEmailLinkKinds,
  HtmlEmailPictureKinds,
  HtmlEmailValues,
  HtmlTokenKinds,
} from '@/types/interfaces/html-email'
import type { SiteToolFindingKind } from '@/types/types/site-tools'
import { SITE_TOOL_FINDING_KINDS } from '@/constants/site-tools'

export const HTML_TOKEN_KINDS: HtmlTokenKinds = {
  OPEN: 'open',
  CLOSE: 'close',
  TEXT: 'text',
  COMMENT: 'comment',
  DOCTYPE: 'doctype',
}

export const CSS_RULE_KINDS: CssRuleKinds = { RULE: 'rule', AT: 'at' }

export const CSS_MISTAKE_KINDS: CssMistakeKinds = {
  UNCLOSED: 'unclosed',
  STRAY: 'stray',
  NO_COLON: 'no-colon',
  COMMENT: 'comment',
}

export const HTML_COMMENT_OPEN: string = '<!--'

export const HTML_COMMENT_CLOSE: string = '-->'

export const HTML_DOCTYPE_WORD: string = 'doctype'

export const HTML_LETTER: RegExp = /^[a-z]/i

export const HTML_NAME_STOPS: string = ' \t\n\r\f/>'

export const HTML_ATTRIBUTE_STOPS: string = ' \t\n\r\f/>='

export const HTML_VALUE_STOPS: string = ' \t\n\r\f>'

export const HTML_BLANKS: string = ' \t\n\r\f'

export const HTML_QUOTES: string = '"\''

export const HTML_RAW_NAMES: string[] = [
  'style',
  'script',
  'title',
  'textarea',
  'xmp',
  'iframe',
  'noembed',
  'noframes',
]

export const HTML_VOID_NAMES: string[] = [
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]

export const HTML_INLINE_NAMES: string[] = [
  'a',
  'abbr',
  'b',
  'bdi',
  'bdo',
  'big',
  'cite',
  'code',
  'del',
  'em',
  'font',
  'i',
  'ins',
  'kbd',
  'mark',
  'q',
  's',
  'samp',
  'small',
  'span',
  'strike',
  'strong',
  'sub',
  'sup',
  'time',
  'tt',
  'u',
  'var',
  'wbr',
]

export const CSS_COMMENT_OPEN: string = '/*'

export const CSS_COMMENT_CLOSE: string = '*/'

export const CSS_HTML_MARKS: string[] = ['<!--', '-->']

export const CSS_NAME_PARTS: RegExp = /[a-z0-9-]/i

export const CSS_FUNCTION_NAME_MOST: number = 30

export const HTML_EMAIL_PICTURE_KINDS: HtmlEmailPictureKinds = {
  OUTSIDE: 'outside',
  DATA: 'data',
  CID: 'cid',
  PLACEHOLDER: 'placeholder',
  NONE: 'none',
  LOCAL: 'local',
}

export const HTML_EMAIL_LINK_KINDS: HtmlEmailLinkKinds = {
  WEB: 'web',
  OTHER: 'other',
  PLACEHOLDER: 'placeholder',
  ANCHOR: 'anchor',
  NONE: 'none',
  SCRIPT: 'script',
  LOCAL: 'local',
}

export const HTML_EMAIL_CHECK_IDS: HtmlEmailCheckIds = {
  SIZE_FINE: 'size-fine',
  SIZE_NEAR: 'size-near',
  SIZE_OVER: 'size-over',
  STYLE_FINE: 'style-fine',
  STYLE_OVER: 'style-over',
  STYLE_BODY: 'style-body',
  STYLE_MISTAKE: 'style-mistake',
  STYLE_SYNTAX: 'style-syntax',
  INLINE_SYNTAX: 'inline-syntax',
  GMAIL_PROPERTIES: 'gmail-properties',
  SCRIPT: 'script',
  IFRAME: 'iframe',
  HANDLERS: 'handlers',
  UNCLOSED: 'unclosed',
  PICTURES_FINE: 'pictures-fine',
  PICTURE_ADDRESS: 'picture-address',
  PICTURE_ALT: 'picture-alt',
  PICTURE_WIDTH: 'picture-width',
  PICTURE_HTTP: 'picture-http',
  PICTURE_MOSTLY: 'picture-mostly',
  LINKS_FINE: 'links-fine',
  LINK_NONE: 'link-none',
  LINK_LOCAL: 'link-local',
  LINK_SCRIPT: 'link-script',
  LINK_HTTP: 'link-http',
  LINK_OTHER: 'link-other',
  LINK_SHORT: 'link-short',
  LINK_NAMELESS: 'link-nameless',
  UNSUBSCRIBE_MISSING: 'unsubscribe-missing',
  UNSUBSCRIBE_THERE: 'unsubscribe-there',
  FRAGMENT: 'fragment',
  DOCTYPE: 'doctype',
  LANG: 'lang',
  TITLE: 'title',
  CHARSET: 'charset',
  CHARSET_OTHER: 'charset-other',
  VIEWPORT: 'viewport',
  PREVIEW: 'preview',
  PREVIEW_BROWSER: 'preview-browser',
  TABLE_ROLE: 'table-role',
  CONTRAST: 'contrast',
  PLACEHOLDERS: 'placeholders',
}

export const HTML_EMAIL_MOST: number = 2_097_152

export const HTML_EMAIL_DEPTH_MOST: number = 256

export const HTML_EMAIL_PLACES_MOST: number = 50

export const HTML_EMAIL_SPAN_MOST: number = 400

export const CSS_MISTAKES_MOST: number = 200

export const CSS_MISTAKE_SHOWN: number = 60

export const HTML_EMAIL_ITEMS_MOST: number = 2_000

export const HTML_EMAIL_LINK_TEXT_MOST: number = 300

export const HTML_EMAIL_FIRST_TEXT_MOST: number = 400

export const HTML_EMAIL_PREVIEW_MOST: number = 110

export const HTML_EMAIL_CUT_MARK: string = '...'

export const HTML_EMAIL_VALUE_MOST: number = 4_000

export const GMAIL_CLIP_BYTES: number = 102 * 1024

export const GMAIL_CLIP_NEAR_BYTES: number = 90 * 1024

export const GMAIL_STYLE_MOST: number = 16_384

export const QUOTED_LINE_MOST: number = 76

export const HTML_EMAIL_PLACEHOLDER_MARKS: string[] = [
  '{{',
  '{%',
  '<%',
  '%%',
  '*|',
  '${',
  '[[',
  '#{',
]

export const HTML_EMAIL_HEAD_ENDS: string[] = ['body', 'table', 'div', 'p', 'center', 'span', 'a']

export const HTML_EMAIL_UNSUBSCRIBE: RegExp =
  /unsub|opt.?out|abmeld|abbestell|d[eé]sabonn|d[eé]sinscri|cancelar.{0,12}suscrip|dar(?:se)?.{0,3}de.{0,3}baja|disiscri|annulla.{0,12}iscri|uitschrij|preference/i

export const HTML_EMAIL_IN_BROWSER: RegExp =
  /^.{0,60}(?:view|open|read|see|trouble|display).{0,60}(?:browser|online|web version)/i

export const HTML_EMAIL_HOST_TEXT: RegExp =
  /^(?:https?:\/\/)?((?:[a-z0-9-]{1,63}\.){1,8}[a-z][a-z0-9-]{1,62})(?:[/?#:]\S*)?$/i

export const HTML_EMAIL_WEB: RegExp = /^https?:/i

export const HTML_EMAIL_PLAIN_WEB: RegExp = /^http:/i

export const HTML_EMAIL_SCRIPT: RegExp = /^(?:javascript|vbscript|data):/i

export const HTML_EMAIL_DATA: RegExp = /^data:/i

export const HTML_EMAIL_CID: RegExp = /^cid:/i

export const HTML_EMAIL_SCHEME: RegExp = /^[a-z][a-z0-9+.-]{1,20}:/i

export const HTML_EMAIL_FILE_SCHEME: RegExp = /^(?:file|blob|about):/i

export const HTML_EMAIL_NO_SCHEME: string = '//'

export const HTML_EMAIL_URL_CONTROLS: RegExp = /[\t\n\r]/g

export const HTML_EMAIL_WORD: RegExp = /\S+/g

export const HTML_EMAIL_WWW: RegExp = /^www\./i

export const HTML_EMAIL_SHORT_HOSTS: string[] = [
  'amzn.to',
  'bit.ly',
  'bitly.com',
  'cutt.ly',
  'goo.gl',
  'is.gd',
  'lnkd.in',
  'ow.ly',
  'rb.gy',
  'rebrand.ly',
  'shorturl.at',
  't.co',
  't.ly',
  'tiny.cc',
  'tinyurl.com',
  'v.gd',
]

export const HTML_EMAIL_HEADINGS_OF_DATA: string[] = ['th', 'caption']

export const HTML_EMAIL_NO_ROLE: string[] = ['presentation', 'none']

export const HTML_EMAIL_UTF8: string[] = ['utf-8', 'utf8']

export const HTML_EMAIL_CHARSET: RegExp = /charset\s{0,5}=\s{0,5}["']?([^"';\s<>]{1,40})/i

export const HTML_EMAIL_BOLD: RegExp = /^(?:bold|bolder|[7-9]00)$/i

export const HTML_EMAIL_BOLD_NAMES: string[] = ['b', 'strong', 'th', 'h1', 'h2', 'h3', 'h4']

export const HTML_EMAIL_PIXELS: RegExp = /^(\d{1,4}(?:\.\d{1,3})?)(px|pt)$/i

export const HTML_EMAIL_ZERO: RegExp = /^0(?:\.0{1,4})?(?:px|pt|em|%)?$/i

export const HTML_EMAIL_IMPORTANT: RegExp = /\s{0,5}!important$/i

export const HTML_EMAIL_PIXELS_A_POINT: number = 96 / 72

export const HTML_EMAIL_TEXT_SIZE: number = 16

export const CONTRAST_LARGE_PIXELS: number = 24

export const CONTRAST_LARGE_BOLD_PIXELS: number = 14 * HTML_EMAIL_PIXELS_A_POINT

export const CONTRAST_LEAST: number = 4.5

export const CONTRAST_LEAST_LARGE: number = 3

export const COLOR_HEX: RegExp = /^#([0-9a-f]{3,8})$/i

export const COLOR_RGB: RegExp =
  /^rgba?\(\s{0,5}(\d{1,3})\s{0,5},\s{0,5}(\d{1,3})\s{0,5},\s{0,5}(\d{1,3})\s{0,5}(?:,\s{0,5}([\d.]{1,8})\s{0,5})?\)$/i

export const COLOR_NAMES: ReadonlyMap<string, string> = new Map([
  ['aqua', '#00ffff'],
  ['black', '#000000'],
  ['blue', '#0000ff'],
  ['fuchsia', '#ff00ff'],
  ['gray', '#808080'],
  ['green', '#008000'],
  ['grey', '#808080'],
  ['lime', '#00ff00'],
  ['maroon', '#800000'],
  ['navy', '#000080'],
  ['olive', '#808000'],
  ['orange', '#ffa500'],
  ['purple', '#800080'],
  ['red', '#ff0000'],
  ['silver', '#c0c0c0'],
  ['teal', '#008080'],
  ['white', '#ffffff'],
  ['yellow', '#ffff00'],
])

export const COLOR_CHANNEL_STARTS: number[] = [0, 2, 4]

export const COLOR_LUMINANCE: number[] = [0.2126, 0.7152, 0.0722]

export const GMAIL_BROKEN_SELECTORS: RegExp =
  /:is\(|:where\(|:not\([^()]{0,200},|\[[^\]]{1,200}\si\]/i

export const GMAIL_BROKEN_FUNCTIONS: string[] = [
  'oklch',
  'oklab',
  'lab',
  'lch',
  'hwb',
  'color',
  'color-mix',
  'cross-fade',
]

export const GMAIL_SPACED_COLOR: RegExp =
  /\b(?:rgb|hsl)a?\(\s{0,5}[\d.]{1,8}(?:%|deg)?\s{1,5}[\d.]/i

export const GMAIL_MEDIA_RANGE: RegExp = /[<>]/

export const CSS_MEDIA_RULE: string = '@media'

export const HTML_EMAIL_STYLE_COLORS: string[] = ['background-color', 'background']

export const CSS_NO_EFFECT: string[] = [
  '0',
  '0px',
  '1',
  '100%',
  'auto',
  'inherit',
  'initial',
  'none',
  'normal',
  'static',
  'unset',
  'visible',
]

export const CSS_NEGATIVE: RegExp = /(?:^|\s)-\.?\d/

export const CSS_VALUE_PARTS: RegExp = /[\s,()/]+/

export const CSS_NUMBER_START: RegExp = /^[-+]?\.?\d/

export const CSS_OWN_PREFIXES: string[] = ['-', 'mso-']

export const CSS_WORD_END: RegExp = /[\s({]/

export const HTML_EMAIL_DATA_SCRIPT: string = 'ld+json'

export const HTML_EMAIL_STYLESHEET: string = 'stylesheet'

export const HTML_EMAIL_PICTURE_DATA: string = 'data'

export const HTML_EMAIL_ADDRESS_END: RegExp = /[?#]/

export const HTML_EMAIL_FEW_WORDS: number = 20

export const HTML_EMAIL_NAMES_SHOWN: number = 6

export const HTML_EMAIL_VALUE_PAIRS: string[][] = [
  ['{{', '}}'],
  ['*|', '|*'],
  ['${', '}'],
  ['[[', ']]'],
]

export const HTML_EMAIL_MARK_PAIRS: string[][] = [
  ...HTML_EMAIL_VALUE_PAIRS,
  ['<%', '%>'],
  ['{%', '%}'],
]

export const HTML_EMAIL_PLACEHOLDER_NAME: RegExp = /^[\w.$@-]{1,60}$/

export const HTML_EMAIL_PLACEHOLDER_SKIPPED: string[] = ['else']

export const HTML_EMAIL_LEAVE_WORD: string = 'unsub'

export const HTML_EMAIL_PLACEHOLDER_MOST: number = 80

export const HTML_EMAIL_BYTES_A_KILOBYTE: number = 1024

export const HTML_EMAIL_SIZE_FORMAT: Intl.NumberFormatOptions = { maximumFractionDigits: 1 }

export const HTML_EMAIL_RATIO_FORMAT: Intl.NumberFormatOptions = {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
}

export const CSS_BLANKS: RegExp = /\s+/

export const CSS_COMBINATOR: RegExp = /[\s>+~]+/

export const CSS_SELECTOR_NAMES: RegExp = /[.#][\w-]+/g

export const CSS_SELECTOR_END: RegExp = /[:[]/

export const CSS_ANY: string = '*'

export const HTML_EMAIL_PAINTS: string[] = [
  'color',
  'background',
  'background-color',
  'background-image',
]

export const HTML_EMAIL_FILL: RegExp = /(?:^|\s)\u200D+(?=\s|$)/g

export const HTML_EMAIL_TEXT_WHOLE: RegExp = /^(?:https?:\/\/|www\.)/i

export const HTML_EMAIL_TEXT_ENDINGS: string[] = [
  'ai',
  'app',
  'at',
  'au',
  'be',
  'biz',
  'br',
  'ca',
  'ch',
  'cn',
  'co',
  'com',
  'de',
  'dev',
  'dk',
  'edu',
  'es',
  'eu',
  'fi',
  'fr',
  'gov',
  'ie',
  'in',
  'info',
  'io',
  'it',
  'jp',
  'me',
  'mx',
  'net',
  'nl',
  'no',
  'nz',
  'online',
  'org',
  'pl',
  'pt',
  'se',
  'shop',
  'store',
  'uk',
  'us',
]

export const HTML_EMAIL_KIND_ORDER: SiteToolFindingKind[] = [
  SITE_TOOL_FINDING_KINDS.BAD,
  SITE_TOOL_FINDING_KINDS.WARN,
  SITE_TOOL_FINDING_KINDS.INFO,
  SITE_TOOL_FINDING_KINDS.GOOD,
]

export const HTML_EMAIL_NO_VALUES: HtmlEmailValues = {
  count: '',
  size: '',
  transit: '',
  limit: '',
  names: '',
  words: '',
  shown: '',
  host: '',
  charset: '',
  text: '',
  color: '',
  ground: '',
  ratio: '',
}
