export const DASHBOARD_STARTER_SOURCE_INDENT: string = '  '

export const DASHBOARD_STARTER_SOURCE_WIDTH: number = 100

export const DASHBOARD_STARTER_SOURCE_HTML_UNITS: RegExp =
  /<style>[\s\S]*?<\/style>|<a\b[^>]*>[\s\S]*?<\/a>|<[^>]+>|[^<]+/g

export const DASHBOARD_STARTER_SOURCE_HTML_TAG: RegExp = /^<\/?!?([A-Za-z][A-Za-z0-9]*)/

export const DASHBOARD_STARTER_SOURCE_HTML_CLOSING: string = '</'

export const DASHBOARD_STARTER_SOURCE_HTML_STYLE: string = 'style'

export const DASHBOARD_STARTER_SOURCE_HTML_STYLE_OPEN: string = '<style>'

export const DASHBOARD_STARTER_SOURCE_HTML_STYLE_CLOSE: string = '</style>'

export const DASHBOARD_STARTER_SOURCE_HTML_INLINE: string[] = ['a', 'br', 'i', 'img', 'span']

export const DASHBOARD_STARTER_SOURCE_HTML_VOID: string[] = ['doctype', 'hr', 'link', 'meta']

export const DASHBOARD_STARTER_SOURCE_HTML_OPENED_TOGETHER: string[] = ['tbody', 'tr']

export const DASHBOARD_STARTER_SOURCE_HTML_CLOSED_TOGETHER: string[] = ['tbody', 'table']

export const DASHBOARD_STARTER_SOURCE_HTML_APOSTROPHE: RegExp = /&#x27;/g

export const DASHBOARD_STARTER_SOURCE_HTML_HIDDEN: RegExp = /[\u00a0\u200b-\u200f\u2060\ufeff]/g

export const DASHBOARD_STARTER_SOURCE_HTML_HIDDEN_NAMES: Record<string, string> = {
  '\u00a0': '&nbsp;',
  '\u200b': '&#8203;',
  '\u200c': '&zwnj;',
  '\u200d': '&zwj;',
  '\u200e': '&lrm;',
  '\u200f': '&rlm;',
  '\u2060': '&#8288;',
  '\ufeff': '&#65279;',
}

export const DASHBOARD_STARTER_SOURCE_CSS_PIECES: RegExp = /(?<=\}|\)\{)/

export const DASHBOARD_STARTER_SOURCE_CSS_OPENING: string = '){'

export const DASHBOARD_STARTER_SOURCE_CSS_CLOSING: string = '}'

export const DASHBOARD_STARTER_SOURCE_REACT_PACKAGE: string = 'react-email'

export const DASHBOARD_STARTER_SOURCE_REACT_OLDER_PACKAGE: string = '@react-email/components'

export const DASHBOARD_STARTER_SOURCE_REACT_SUFFIX: string = 'Email'

export const DASHBOARD_STARTER_SOURCE_REACT_FRAME: string[] = [
  'Body',
  'Head',
  'Html',
  'Preview',
  'Section',
]

export const DASHBOARD_STARTER_SOURCE_REACT_ATTRIBUTES: string[] = [
  'as',
  'align',
  'href',
  'target',
  'src',
  'alt',
  'width',
  'height',
  'valign',
]

export const DASHBOARD_STARTER_SOURCE_REACT_BREAK: string = 'br'

export const DASHBOARD_STARTER_SOURCE_REACT_SPACE: string = "{' '}"

export const DASHBOARD_STARTER_SOURCE_REACT_SLOT_OPENING: string = '{'

export const DASHBOARD_STARTER_SOURCE_REACT_SLOT_CLOSING: string = '}'

export const DASHBOARD_STARTER_SOURCE_REACT_ESCAPED: RegExp = /[&<>{}'"]/g

export const DASHBOARD_STARTER_SOURCE_REACT_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '{': '&#123;',
  '}': '&#125;',
  "'": '&apos;',
  '"': '&quot;',
}

export const DASHBOARD_STARTER_SOURCE_REACT_SHORT_NAME: number = 4

export const DASHBOARD_STARTER_SOURCE_REACT_QUOTE: string = "'"

export const DASHBOARD_STARTER_SOURCE_REACT_OTHER_QUOTE: string = '"'

export const DASHBOARD_STARTER_SOURCE_REACT_STRING_ESCAPED: RegExp = /['\\]/g

export const DASHBOARD_STARTER_SOURCE_REACT_TEMPLATE_ESCAPED: RegExp = /[`\\]|\$(?=\{)/g

export const DASHBOARD_STARTER_SOURCE_REACT_NUMBERED: RegExp = /-\d+$/

export const DASHBOARD_STARTER_SOURCE_REACT_BODY_STYLE: string = 'body'

export const DASHBOARD_STARTER_SOURCE_REACT_PAGE_STYLE: string = 'page'

export const DASHBOARD_STARTER_SOURCE_REACT_DARK: string = 'darkMode'

export const DASHBOARD_STARTER_SOURCE_REACT_STYLES: string = 'styles'

export const DASHBOARD_STARTER_SOURCE_REACT_FONTS: string[] = [
  'bodyFont',
  'headingFont',
  'monoFont',
]

export const DASHBOARD_STARTER_SOURCE_REACT_MONO: string = 'monospace'
