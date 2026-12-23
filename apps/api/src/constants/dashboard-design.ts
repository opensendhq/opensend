import { DASHBOARD_OBJECTS, DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { FONT_FAMILY_PATTERN } from '#api/constants/fonts'
import type {
  DashboardDesign,
  DashboardDesignAligns,
  DashboardDesignBlock,
  DashboardDesignCodeLanguages,
  DashboardDesignCodeThemes,
  DashboardDesignDevices,
  DashboardDesignedBody,
  DashboardDesignFont,
  DashboardDesignFontFormats,
  DashboardDesignFontStyles,
  DashboardDesignFontWeights,
  DashboardDesignHeadings,
  DashboardDesignHolder,
  DashboardDesignKinds,
  DashboardDesignLooks,
  DashboardDesignOperation,
  DashboardDesignOperationFields,
  DashboardDesignOperationKinds,
  DashboardDesignTargets,
  DashboardDesignValigns,
} from '#api/types/interfaces/dashboard-design'
import type {
  DashboardDesignShift,
  DashboardDesignTextSelector,
} from '#api/types/interfaces/dashboard-design-kit'
import type {
  DashboardDesignCodeLanguage,
  DashboardDesignCodeTheme,
  DashboardDesignField,
  DashboardDesignFontWeight,
  DashboardDesignKind,
  DashboardDesignOperationField,
  DashboardDesignOperationKind,
} from '#api/types/types/dashboard-design'

export const DASHBOARD_DESIGN_KINDS: DashboardDesignKinds = {
  SECTION: 'Section',
  ROW: 'Row',
  COLUMN: 'Column',
  CONTAINER: 'Container',
  TEXT: 'Text',
  HEADING: 'Heading',
  BUTTON: 'Button',
  LINK: 'Link',
  IMG: 'Img',
  HR: 'Hr',
  MARKDOWN: 'Markdown',
  CODE_BLOCK: 'CodeBlock',
  CODE_INLINE: 'CodeInline',
  HTML: 'Html',
}

export const DASHBOARD_DESIGN_DEVICES: DashboardDesignDevices = {
  DESKTOP: 'desktop',
  PHONE: 'phone',
}

export const DASHBOARD_DESIGN_ALIGNS: DashboardDesignAligns = {
  LEFT: 'left',
  CENTER: 'center',
  RIGHT: 'right',
}

export const DASHBOARD_DESIGN_VALIGNS: DashboardDesignValigns = {
  TOP: 'top',
  MIDDLE: 'middle',
  BOTTOM: 'bottom',
}

export const DASHBOARD_DESIGN_HEADINGS: DashboardDesignHeadings = {
  H1: 'h1',
  H2: 'h2',
  H3: 'h3',
  H4: 'h4',
  H5: 'h5',
  H6: 'h6',
}

export const DASHBOARD_DESIGN_TARGETS: DashboardDesignTargets = {
  BLANK: '_blank',
  SELF: '_self',
}

export const DASHBOARD_DESIGN_CONTAINER_KINDS: DashboardDesignKind[] = [
  DASHBOARD_DESIGN_KINDS.SECTION,
  DASHBOARD_DESIGN_KINDS.ROW,
  DASHBOARD_DESIGN_KINDS.COLUMN,
  DASHBOARD_DESIGN_KINDS.CONTAINER,
]

export const DASHBOARD_DESIGN_TEXT_KINDS: DashboardDesignKind[] = [
  DASHBOARD_DESIGN_KINDS.TEXT,
  DASHBOARD_DESIGN_KINDS.HEADING,
  DASHBOARD_DESIGN_KINDS.BUTTON,
  DASHBOARD_DESIGN_KINDS.LINK,
  DASHBOARD_DESIGN_KINDS.MARKDOWN,
  DASHBOARD_DESIGN_KINDS.CODE_BLOCK,
  DASHBOARD_DESIGN_KINDS.CODE_INLINE,
]

export const DASHBOARD_DESIGN_IMAGE_PLACEHOLDER: string = 'https://example.com/image.png'

export const DASHBOARD_DESIGN_LINK_PLACEHOLDER: string = 'https://example.com'

export const DASHBOARD_DESIGN_BLOCK_MARK: string = 'data-block'

export const DASHBOARD_DESIGN_VARIABLE_MARK: string = 'data-variable'

export const DASHBOARD_DESIGN_PAGE_MARK: string = 'data-page'

export const DASHBOARD_DESIGN_RAW_MARK: string = 'data-raw'

export const DASHBOARD_DESIGN_KIND_FIELDS: Record<DashboardDesignKind, DashboardDesignField[]> = {
  [DASHBOARD_DESIGN_KINDS.SECTION]: ['children'],
  [DASHBOARD_DESIGN_KINDS.ROW]: ['children', 'stack'],
  [DASHBOARD_DESIGN_KINDS.COLUMN]: ['children', 'width', 'valign'],
  [DASHBOARD_DESIGN_KINDS.CONTAINER]: ['children'],
  [DASHBOARD_DESIGN_KINDS.TEXT]: ['text'],
  [DASHBOARD_DESIGN_KINDS.HEADING]: ['text', 'as'],
  [DASHBOARD_DESIGN_KINDS.BUTTON]: ['text', 'href', 'target'],
  [DASHBOARD_DESIGN_KINDS.LINK]: ['text', 'href', 'target'],
  [DASHBOARD_DESIGN_KINDS.IMG]: ['src', 'alt', 'width', 'height'],
  [DASHBOARD_DESIGN_KINDS.HR]: [],
  [DASHBOARD_DESIGN_KINDS.MARKDOWN]: ['text'],
  [DASHBOARD_DESIGN_KINDS.CODE_BLOCK]: ['text', 'language', 'theme', 'lineNumbers'],
  [DASHBOARD_DESIGN_KINDS.CODE_INLINE]: ['text'],
  [DASHBOARD_DESIGN_KINDS.HTML]: ['text'],
}

export const DASHBOARD_DESIGN_FIELDS: DashboardDesignField[] = [
  'text',
  'children',
  'href',
  'target',
  'src',
  'alt',
  'width',
  'height',
  'valign',
  'as',
  'language',
  'theme',
  'lineNumbers',
  'stack',
]

export const DASHBOARD_DESIGN_BODY_PATH: string[] = ['body']

export const DASHBOARD_DESIGN_CHILDREN_FIELD: DashboardDesignField = 'children'

export const DASHBOARD_DESIGN_ID_FIELD: string = 'id'

export const DASHBOARD_DESIGN_NEEDED_FIELDS: Record<DashboardDesignKind, DashboardDesignField[]> = {
  [DASHBOARD_DESIGN_KINDS.SECTION]: [],
  [DASHBOARD_DESIGN_KINDS.ROW]: [],
  [DASHBOARD_DESIGN_KINDS.COLUMN]: [],
  [DASHBOARD_DESIGN_KINDS.CONTAINER]: [],
  [DASHBOARD_DESIGN_KINDS.TEXT]: ['text'],
  [DASHBOARD_DESIGN_KINDS.HEADING]: ['text'],
  [DASHBOARD_DESIGN_KINDS.BUTTON]: ['text', 'href'],
  [DASHBOARD_DESIGN_KINDS.LINK]: ['text', 'href'],
  [DASHBOARD_DESIGN_KINDS.IMG]: ['src'],
  [DASHBOARD_DESIGN_KINDS.HR]: [],
  [DASHBOARD_DESIGN_KINDS.MARKDOWN]: ['text'],
  [DASHBOARD_DESIGN_KINDS.CODE_BLOCK]: ['text'],
  [DASHBOARD_DESIGN_KINDS.CODE_INLINE]: ['text'],
  [DASHBOARD_DESIGN_KINDS.HTML]: ['text'],
}

export const DASHBOARD_DESIGN_FAMILY_KINDS: DashboardDesignKind[] = [
  DASHBOARD_DESIGN_KINDS.HEADING,
  DASHBOARD_DESIGN_KINDS.BUTTON,
  DASHBOARD_DESIGN_KINDS.LINK,
]

export const DASHBOARD_DESIGN_OWN_LINE_KINDS: DashboardDesignKind[] = [
  DASHBOARD_DESIGN_KINDS.BUTTON,
  DASHBOARD_DESIGN_KINDS.LINK,
]

export const DASHBOARD_DESIGN_BASE_TYPE: string[] = ['fontSize', 'lineHeight', 'fontFamily']

export const DASHBOARD_DESIGN_FAMILY: string = 'fontFamily'

export const DASHBOARD_DESIGN_BACKGROUNDS: string[] = ['backgroundColor', 'background']

export const DASHBOARD_DESIGN_MAX_WIDTH: string = 'maxWidth'

export const DASHBOARD_DESIGN_MARGIN: string = 'margin'

export const DASHBOARD_DESIGN_CENTRED: string = '0 auto'

export const DASHBOARD_DESIGN_LANGUAGE: string = 'en'

export const DASHBOARD_DESIGN_CODE_LANGUAGES: DashboardDesignCodeLanguages = {
  TEXT: 'text',
  BASH: 'bash',
  C: 'c',
  CPP: 'cpp',
  CSHARP: 'csharp',
  CSS: 'css',
  DIFF: 'diff',
  GO: 'go',
  GRAPHQL: 'graphql',
  HTML: 'html',
  HTTP: 'http',
  JAVA: 'java',
  JAVASCRIPT: 'javascript',
  JSON: 'json',
  JSX: 'jsx',
  KOTLIN: 'kotlin',
  MARKDOWN: 'markdown',
  PHP: 'php',
  PYTHON: 'python',
  RUBY: 'ruby',
  RUST: 'rust',
  SQL: 'sql',
  SWIFT: 'swift',
  TOML: 'toml',
  TSX: 'tsx',
  TYPESCRIPT: 'typescript',
  XML: 'xml',
  YAML: 'yaml',
}

export const DASHBOARD_DESIGN_CODE_ALIASES: Record<string, DashboardDesignCodeLanguage> = {
  plain: DASHBOARD_DESIGN_CODE_LANGUAGES.TEXT,
  plaintext: DASHBOARD_DESIGN_CODE_LANGUAGES.TEXT,
  txt: DASHBOARD_DESIGN_CODE_LANGUAGES.TEXT,
  js: DASHBOARD_DESIGN_CODE_LANGUAGES.JAVASCRIPT,
  mjs: DASHBOARD_DESIGN_CODE_LANGUAGES.JAVASCRIPT,
  cjs: DASHBOARD_DESIGN_CODE_LANGUAGES.JAVASCRIPT,
  ts: DASHBOARD_DESIGN_CODE_LANGUAGES.TYPESCRIPT,
  sh: DASHBOARD_DESIGN_CODE_LANGUAGES.BASH,
  shell: DASHBOARD_DESIGN_CODE_LANGUAGES.BASH,
  zsh: DASHBOARD_DESIGN_CODE_LANGUAGES.BASH,
  py: DASHBOARD_DESIGN_CODE_LANGUAGES.PYTHON,
  rb: DASHBOARD_DESIGN_CODE_LANGUAGES.RUBY,
  rs: DASHBOARD_DESIGN_CODE_LANGUAGES.RUST,
  cs: DASHBOARD_DESIGN_CODE_LANGUAGES.CSHARP,
  'c++': DASHBOARD_DESIGN_CODE_LANGUAGES.CPP,
  golang: DASHBOARD_DESIGN_CODE_LANGUAGES.GO,
  htm: DASHBOARD_DESIGN_CODE_LANGUAGES.HTML,
  md: DASHBOARD_DESIGN_CODE_LANGUAGES.MARKDOWN,
  yml: DASHBOARD_DESIGN_CODE_LANGUAGES.YAML,
}

export const DASHBOARD_DESIGN_CODE_THEMES: DashboardDesignCodeThemes = {
  ONE_DARK: 'oneDark',
  ONE_LIGHT: 'oneLight',
  DRACULA: 'dracula',
  NORD: 'nord',
  VSC_DARK_PLUS: 'vscDarkPlus',
  VS: 'vs',
  GHCOLORS: 'ghcolors',
  MATERIAL_LIGHT: 'materialLight',
}

export const DASHBOARD_DESIGN_CODE_THEME: DashboardDesignCodeTheme =
  DASHBOARD_DESIGN_CODE_THEMES.ONE_DARK

export const DASHBOARD_DESIGN_NODES_MAX: number = 500

export const DASHBOARD_DESIGN_DEPTH_MAX: number = 8

export const DASHBOARD_DESIGN_TEXT_MAX: number = 20_000

export const DASHBOARD_DESIGN_HTML_MAX: number = 60_000

export const DASHBOARD_DESIGN_CODE_LINE_MAX: number = 1_000

export const DASHBOARD_DESIGN_EMPHASIS_MARKS_MAX: number = 200

export const DASHBOARD_DESIGN_EMPHASIS_READ_MAX: number =
  DASHBOARD_DESIGN_EMPHASIS_MARKS_MAX * DASHBOARD_DESIGN_TEXT_MAX

export const DASHBOARD_DESIGN_EMPHASIS_ENOUGH: string = 'more emphasis than a letter holds'

export const DASHBOARD_DESIGN_EMPHASIS_OPENING: RegExp = /^[*_]/

export const DASHBOARD_DESIGN_EMPHASIS_MARK: RegExp = /[*_]/g

export const DASHBOARD_DESIGN_CSS_MAX: number = 20_000

export const DASHBOARD_DESIGN_CLASS_MAX: number = 200

export const dashboardDesignTextMax = (kind: DashboardDesignKind): number =>
  kind === DASHBOARD_DESIGN_KINDS.HTML ? DASHBOARD_DESIGN_HTML_MAX : DASHBOARD_DESIGN_TEXT_MAX

export const DASHBOARD_DESIGN_PREVIEW_MAX: number = 256

export const DASHBOARD_DESIGN_URL_MAX: number = 2048

export const DASHBOARD_DESIGN_ALT_MAX: number = 512

export const DASHBOARD_DESIGN_LENGTH_MAX: number = 32

export const DASHBOARD_DESIGN_CODE_NAME_MAX: number = 64

export const DASHBOARD_DESIGN_STYLE_NAME_MAX: number = 64

export const DASHBOARD_DESIGN_STYLE_VALUE_MAX: number = 512

export const DASHBOARD_DESIGN_JSON_MAX: number = 200_000

export const DASHBOARD_DESIGN_ID: RegExp = /^[a-z0-9][a-z0-9-]{0,62}$/

export const DASHBOARD_DESIGN_ID_START: string = 'b'

export const DASHBOARD_DESIGN_ID_JOINER: string = '-'

export const DASHBOARD_DESIGN_ID_AGAIN: string = '-x'

export const DASHBOARD_DESIGN_URL_SCHEMES: string[] = ['http:', 'https:', 'mailto:', 'tel:', 'cid:']

export const DASHBOARD_DESIGN_UNSAFE_URL: string = '#'

export const DASHBOARD_DESIGN_WHOLE_SLOT: RegExp = /^\{\{\s*[A-Za-z_][A-Za-z0-9_]*\s*\}\}$/

export const DASHBOARD_DESIGN_SLOT_PARTS: RegExp = /(\{\{\s*[A-Za-z_][A-Za-z0-9_]*\s*\}\})/

export const DASHBOARD_DESIGN_NULL_BYTE: string = String.fromCharCode(0)

export const DASHBOARD_DESIGN_STYLE_CAPITAL: RegExp = /[A-Z]/g

export const DASHBOARD_DESIGN_STYLE_DASH: RegExp = /-([a-z])/g

export const DASHBOARD_DESIGN_COLOURS: RegExp[] = [
  /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i,
  /^rgba?\((?:\s*[\d.]+%?\s*,){2,3}\s*[\d.]+%?\s*\)$/i,
  /^transparent$/i,
  /^inherit$/i,
  /^[a-z]+$/i,
]

export const DASHBOARD_DESIGN_LENGTH: RegExp[] = [
  /^-?[\d.]+(?:px|pt|em|rem|%|vw|vh)?$/i,
  /^0$/,
  /^auto$/i,
]

export const DASHBOARD_DESIGN_LENGTHS: RegExp[] = [
  /^(?:(?:-?[\d.]+(?:px|pt|em|rem|%)?|auto)\s+){0,3}(?:-?[\d.]+(?:px|pt|em|rem|%)?|auto)$/i,
  /^0$/,
]

export const DASHBOARD_DESIGN_BORDERS: RegExp[] = [
  /^(?:none)$/i,
  /^[\d.]+px\s+(?:solid|dashed|dotted|double)\s+(?:#[0-9a-f]{3,8}|rgba?\([\d.,\s%]+\)|[a-z]+)$/i,
]

export const DASHBOARD_DESIGN_IMAGES: RegExp[] = [
  /^none$/i,
  /^url\(['"]?(?:https?:\/\/|cid:)[^'")\s]{1,1024}['"]?\)$/i,
]

export const DASHBOARD_DESIGN_STYLE_PROPERTIES: Record<string, RegExp[]> = {
  color: DASHBOARD_DESIGN_COLOURS,
  'background-color': DASHBOARD_DESIGN_COLOURS,
  background: DASHBOARD_DESIGN_COLOURS,
  'background-image': DASHBOARD_DESIGN_IMAGES,
  'background-size': [/^(?:auto|cover|contain|[\d.]+(?:px|%)(?:\s+[\d.]+(?:px|%))?)$/i],
  'background-position': [/^[\w\s%.-]{1,64}$/i],
  'background-repeat': [/^(?:repeat|no-repeat|repeat-x|repeat-y)$/i],
  'font-size': DASHBOARD_DESIGN_LENGTH,
  'font-family': [FONT_FAMILY_PATTERN],
  'font-weight': [/^(?:normal|bold|bolder|lighter|[1-9]00)$/i],
  'font-style': [/^(?:normal|italic|oblique)$/i],
  'text-align': [/^(?:left|right|center|justify)$/i],
  'text-decoration': [/^(?:none|underline|line-through|overline)$/i],
  'text-transform': [/^(?:none|uppercase|lowercase|capitalize)$/i],
  'letter-spacing': DASHBOARD_DESIGN_LENGTH,
  'line-height': [/^(?:normal|[\d.]+(?:px|pt|em|rem|%)?)$/i],
  'white-space': [/^(?:normal|nowrap|pre|pre-wrap|pre-line)$/i],
  'word-break': [/^(?:normal|break-all|keep-all|break-word)$/i],
  margin: DASHBOARD_DESIGN_LENGTHS,
  'margin-top': DASHBOARD_DESIGN_LENGTH,
  'margin-bottom': DASHBOARD_DESIGN_LENGTH,
  'margin-left': DASHBOARD_DESIGN_LENGTH,
  'margin-right': DASHBOARD_DESIGN_LENGTH,
  padding: DASHBOARD_DESIGN_LENGTHS,
  'padding-top': DASHBOARD_DESIGN_LENGTH,
  'padding-bottom': DASHBOARD_DESIGN_LENGTH,
  'padding-left': DASHBOARD_DESIGN_LENGTH,
  'padding-right': DASHBOARD_DESIGN_LENGTH,
  border: DASHBOARD_DESIGN_BORDERS,
  'border-top': DASHBOARD_DESIGN_BORDERS,
  'border-bottom': DASHBOARD_DESIGN_BORDERS,
  'border-left': DASHBOARD_DESIGN_BORDERS,
  'border-right': DASHBOARD_DESIGN_BORDERS,
  'border-color': DASHBOARD_DESIGN_COLOURS,
  'border-radius': DASHBOARD_DESIGN_LENGTHS,
  'border-collapse': [/^(?:collapse|separate)$/i],
  'border-spacing': DASHBOARD_DESIGN_LENGTHS,
  width: DASHBOARD_DESIGN_LENGTH,
  'min-width': DASHBOARD_DESIGN_LENGTH,
  'max-width': DASHBOARD_DESIGN_LENGTH,
  height: DASHBOARD_DESIGN_LENGTH,
  'min-height': DASHBOARD_DESIGN_LENGTH,
  'max-height': DASHBOARD_DESIGN_LENGTH,
  display: [/^(?:block|inline|inline-block|none|table|table-cell|table-row|flex)$/i],
  'vertical-align': [/^(?:top|middle|bottom|baseline|sub|super)$/i],
  overflow: [/^(?:visible|hidden|auto|scroll)$/i],
  opacity: [/^(?:0|1|0?\.\d+)$/],
  'box-shadow': [/^none$/i, /^[\d.\spx]+(?:#[0-9a-f]{3,8}|rgba?\([\d.,\s%]+\))$/i],
  'list-style-type': [/^(?:none|disc|circle|square|decimal|lower-alpha|upper-alpha)$/i],
}

export const DASHBOARD_DESIGN_PHONE_PROPERTIES: string[] = [
  'fontSize',
  'lineHeight',
  'textAlign',
  'padding',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'margin',
  'marginTop',
  'marginRight',
  'marginBottom',
  'marginLeft',
  'width',
  'maxWidth',
  'height',
]

export const DASHBOARD_DESIGN_DARK_PROPERTIES: string[] = ['color', 'backgroundColor', 'borderColor']

export const DASHBOARD_DESIGN_PHONE_BREAKPOINT: number = 600

export const DASHBOARD_DESIGN_PHONE_MEDIA: string = `@media (max-width: ${DASHBOARD_DESIGN_PHONE_BREAKPOINT}px)`

export const DASHBOARD_DESIGN_DARK_MEDIA: string = '@media (prefers-color-scheme: dark)'

export const DASHBOARD_DESIGN_DARK_FEATURE: string = 'prefers-color-scheme'

export const DASHBOARD_DESIGN_SCHEME_METAS: string[] = ['color-scheme', 'supported-color-schemes']

export const DASHBOARD_DESIGN_SCHEMES: string = 'light dark'

export const DASHBOARD_DESIGN_RULE_PREFIX: string = 'r-'

export const DASHBOARD_DESIGN_PAGE_RULE: string = 'page'

export const DASHBOARD_DESIGN_BODY_RULE: string = 'body'

export const DASHBOARD_DESIGN_PAGE_RULES: string[] = [
  DASHBOARD_DESIGN_PAGE_RULE,
  DASHBOARD_DESIGN_BODY_RULE,
]

export const dashboardDesignRuleClass = (id: string): string =>
  `${DASHBOARD_DESIGN_RULE_PREFIX}${id}`

export const DASHBOARD_DESIGN_PAGE_CLASS: string = `${DASHBOARD_DESIGN_RULE_PREFIX}${DASHBOARD_DESIGN_PAGE_RULE}`

export const DASHBOARD_DESIGN_BODY_CLASS: string = `${DASHBOARD_DESIGN_RULE_PREFIX}${DASHBOARD_DESIGN_BODY_RULE}`

export const DASHBOARD_DESIGN_BODY_CELL: string = '>table>tbody>tr>td'

export const DASHBOARD_DESIGN_BODY_SELECTOR: string = `.${DASHBOARD_DESIGN_BODY_CLASS},.${DASHBOARD_DESIGN_BODY_CLASS}${DASHBOARD_DESIGN_BODY_CELL}`

export const DASHBOARD_DESIGN_RULE_FIELDS: (keyof DashboardDesignBlock)[] = [
  'only',
  'stack',
  'phone',
  'dark',
]

export const DASHBOARD_DESIGN_CLASS_NAMES: RegExp =
  /^[A-Za-z_][A-Za-z0-9_-]*(?: [A-Za-z_][A-Za-z0-9_-]*)*$/

export const DASHBOARD_DESIGN_CLASS_SEPARATOR: string = ' '

export const DASHBOARD_DESIGN_IMPORTANT: string = '!important'

export const DASHBOARD_DESIGN_PIXEL_UNIT: string = 'px'

export const DASHBOARD_DESIGN_UNITLESS: string[] = ['lineHeight']

export const DASHBOARD_DESIGN_BACKGROUND_COLOUR: string = 'backgroundColor'

export const DASHBOARD_DESIGN_DISPLAY: string = 'display'

export const DASHBOARD_DESIGN_HIDDEN: Record<string, string> = {
  display: 'none',
  'max-height': '0',
  overflow: 'hidden',
  'mso-hide': 'all',
}

export const DASHBOARD_DESIGN_SHOWN: Record<string, string> = {
  'max-height': 'none',
  overflow: 'visible',
}

export const DASHBOARD_DESIGN_STACKED: Record<string, string> = {
  display: 'block',
  width: '100%',
  'box-sizing': 'border-box',
}

export const DASHBOARD_DESIGN_STACKED_DISPLAY: string = 'block'

export const DASHBOARD_DESIGN_STACKED_CELLS: string = '>*>*>*'

export const DASHBOARD_DESIGN_KIND_DISPLAYS: Record<DashboardDesignKind, string> = {
  [DASHBOARD_DESIGN_KINDS.SECTION]: 'table',
  [DASHBOARD_DESIGN_KINDS.ROW]: 'table',
  [DASHBOARD_DESIGN_KINDS.COLUMN]: 'table-cell',
  [DASHBOARD_DESIGN_KINDS.CONTAINER]: 'table',
  [DASHBOARD_DESIGN_KINDS.TEXT]: 'block',
  [DASHBOARD_DESIGN_KINDS.HEADING]: 'block',
  [DASHBOARD_DESIGN_KINDS.BUTTON]: 'inline-block',
  [DASHBOARD_DESIGN_KINDS.LINK]: 'inline-block',
  [DASHBOARD_DESIGN_KINDS.IMG]: 'block',
  [DASHBOARD_DESIGN_KINDS.HR]: 'block',
  [DASHBOARD_DESIGN_KINDS.MARKDOWN]: 'block',
  [DASHBOARD_DESIGN_KINDS.CODE_BLOCK]: 'block',
  [DASHBOARD_DESIGN_KINDS.CODE_INLINE]: 'inline-block',
  [DASHBOARD_DESIGN_KINDS.HTML]: 'block',
}

export const DASHBOARD_DESIGN_SHOWN_TAGS: Partial<Record<DashboardDesignKind, string>> = {
  [DASHBOARD_DESIGN_KINDS.CODE_INLINE]: 'code',
}

export const DASHBOARD_DESIGN_STYLED_INSIDE: Partial<Record<DashboardDesignKind, string>> = {
  [DASHBOARD_DESIGN_KINDS.CODE_BLOCK]: '>pre',
}

export const DASHBOARD_DESIGN_CSS_BANNED: string[] = [
  '</style',
  '@import',
  'expression(',
  'javascript:',
  'behavior:',
  '-moz-binding',
]

export const DASHBOARD_DESIGN_CSS_COMMENT: RegExp = /\/\*[\s\S]*?\*\//g

export const DASHBOARD_DESIGN_CSS_HEX_ESCAPE: RegExp = /\\([0-9a-f]{1,6})[ \t\r\n\f]?/gi

export const DASHBOARD_DESIGN_CSS_ESCAPE: RegExp = /\\([^\r\n\f])/g

export const DASHBOARD_DESIGN_CSS_CODE_POINT_MAX: number = 0x10ffff

export const DASHBOARD_DESIGN_CODE_MARK_OPEN: string = 'CODEPH9Z'

export const DASHBOARD_DESIGN_CODE_MARK_CLOSE: string = 'Z9HPEDOC'

export const DASHBOARD_DESIGN_CODE_MARKER: RegExp =
  /CODEPH9Z([A-Za-z_](?:(?!CODEPH9Z)[A-Za-z0-9_])*?)Z9HPEDOC/g

export const DASHBOARD_DESIGN_INVISIBLE_RUN: RegExp = /[​-‏﻿ ⁠]{3,}/g

export const DASHBOARD_DESIGN_CODE_SPACE: RegExp = /\u00a0\u200d\u200b/g

export const DASHBOARD_DESIGN_BLANK_LINES: RegExp = /\n{3,}/g

export const DASHBOARD_DESIGN_REACT_MARKS: RegExp = /<!--(?:\$\??|\/\$|html|head|body| )-->/g

export const DASHBOARD_DESIGN_PRELOADS: RegExp = /<link rel="preload"[^<>]*\/>/g

export const DASHBOARD_DESIGN_HEADING_TEXT: Record<string, unknown> = { uppercase: false }

export const DASHBOARD_DESIGN_TEXT_SELECTORS: DashboardDesignTextSelector[] = [
  { selector: 'span.cio', format: 'skip' },
]

export const DASHBOARD_DESIGN_PROPS: Record<string, string> = {
  style: 'style',
  align: 'align',
  href: 'href',
  target: 'target',
  src: 'src',
  alt: 'alt',
  width: 'width',
  height: 'height',
  valign: 'valign',
  as: 'as',
}

export const DASHBOARD_DESIGN_FONT_FORMATS: DashboardDesignFontFormats = {
  WOFF2: 'woff2',
  WOFF: 'woff',
  TRUETYPE: 'truetype',
  OPENTYPE: 'opentype',
}

export const DASHBOARD_DESIGN_FONT_STYLES: DashboardDesignFontStyles = {
  NORMAL: 'normal',
  ITALIC: 'italic',
}

export const DASHBOARD_DESIGN_FONT_WEIGHTS: DashboardDesignFontWeights = {
  NORMAL: 'normal',
  BOLD: 'bold',
}

export const DASHBOARD_DESIGN_FONT_WEIGHT_NUMBERS: Record<DashboardDesignFontWeight, number> = {
  [DASHBOARD_DESIGN_FONT_WEIGHTS.NORMAL]: 400,
  [DASHBOARD_DESIGN_FONT_WEIGHTS.BOLD]: 700,
}

export const DASHBOARD_DESIGN_FONT_WEIGHT_MIN: number = 100

export const DASHBOARD_DESIGN_FONT_WEIGHT_MAX: number = 900

export const DASHBOARD_DESIGN_FONT_WEIGHT_STEP: number = 100

export const DASHBOARD_DESIGN_FONT_WEIGHT_RANGE: RegExp = /^(\d{3}) (\d{3})$/

export const DASHBOARD_DESIGN_FONTS_MAX: number = 4

export const DASHBOARD_DESIGN_FONT_NAME: RegExp = /^[A-Za-z0-9][A-Za-z0-9 _-]{0,63}$/

export const DASHBOARD_DESIGN_FONT_BARE_NAME: RegExp = /^[A-Za-z][A-Za-z0-9-]*$/

export const DASHBOARD_DESIGN_FONT_QUOTES: RegExp = /['"]/g

export const DASHBOARD_DESIGN_FONT_SPACES: RegExp = /\s+/g

export const DASHBOARD_DESIGN_FAMILY_SEPARATOR: string = ','

export const DASHBOARD_DESIGN_FONT_SCHEME: string = 'https:'

export const DASHBOARD_DESIGN_FONT_URL_UNSAFE: RegExp = /["\\<>\s]/g

export const DASHBOARD_DESIGN_OPERATION_KINDS: DashboardDesignOperationKinds = {
  INSERT: 'insert',
  UPDATE: 'update',
  MOVE: 'move',
  REMOVE: 'remove',
  DUPLICATE: 'duplicate',
  PAGE: 'page',
}

export const DASHBOARD_DESIGN_OPERATION_FIELDS: DashboardDesignOperationFields = {
  ID: 'id',
  BLOCK: 'block',
  PARENT: 'parent',
  INDEX: 'index',
  SET: 'set',
  STYLE: 'style',
  PREVIEW: 'preview',
  FONTS: 'fonts',
  PHONE: 'phone',
  DARK: 'dark',
  CSS: 'css',
}

export const DASHBOARD_DESIGN_OPERATION_TAKES: Record<
  DashboardDesignOperationKind,
  DashboardDesignOperationField[]
> = {
  [DASHBOARD_DESIGN_OPERATION_KINDS.INSERT]: [
    DASHBOARD_DESIGN_OPERATION_FIELDS.BLOCK,
    DASHBOARD_DESIGN_OPERATION_FIELDS.PARENT,
    DASHBOARD_DESIGN_OPERATION_FIELDS.INDEX,
  ],
  [DASHBOARD_DESIGN_OPERATION_KINDS.UPDATE]: [
    DASHBOARD_DESIGN_OPERATION_FIELDS.ID,
    DASHBOARD_DESIGN_OPERATION_FIELDS.SET,
    DASHBOARD_DESIGN_OPERATION_FIELDS.STYLE,
    DASHBOARD_DESIGN_OPERATION_FIELDS.PHONE,
    DASHBOARD_DESIGN_OPERATION_FIELDS.DARK,
  ],
  [DASHBOARD_DESIGN_OPERATION_KINDS.MOVE]: [
    DASHBOARD_DESIGN_OPERATION_FIELDS.ID,
    DASHBOARD_DESIGN_OPERATION_FIELDS.PARENT,
    DASHBOARD_DESIGN_OPERATION_FIELDS.INDEX,
  ],
  [DASHBOARD_DESIGN_OPERATION_KINDS.REMOVE]: [DASHBOARD_DESIGN_OPERATION_FIELDS.ID],
  [DASHBOARD_DESIGN_OPERATION_KINDS.DUPLICATE]: [DASHBOARD_DESIGN_OPERATION_FIELDS.ID],
  [DASHBOARD_DESIGN_OPERATION_KINDS.PAGE]: [
    DASHBOARD_DESIGN_OPERATION_FIELDS.STYLE,
    DASHBOARD_DESIGN_OPERATION_FIELDS.PREVIEW,
    DASHBOARD_DESIGN_OPERATION_FIELDS.FONTS,
    DASHBOARD_DESIGN_OPERATION_FIELDS.DARK,
    DASHBOARD_DESIGN_OPERATION_FIELDS.CSS,
  ],
}

export const DASHBOARD_DESIGN_OPERATION_NEEDS: Record<
  DashboardDesignOperationKind,
  DashboardDesignOperationField[]
> = {
  [DASHBOARD_DESIGN_OPERATION_KINDS.INSERT]: [DASHBOARD_DESIGN_OPERATION_FIELDS.BLOCK],
  [DASHBOARD_DESIGN_OPERATION_KINDS.UPDATE]: [DASHBOARD_DESIGN_OPERATION_FIELDS.ID],
  [DASHBOARD_DESIGN_OPERATION_KINDS.MOVE]: [DASHBOARD_DESIGN_OPERATION_FIELDS.ID],
  [DASHBOARD_DESIGN_OPERATION_KINDS.REMOVE]: [DASHBOARD_DESIGN_OPERATION_FIELDS.ID],
  [DASHBOARD_DESIGN_OPERATION_KINDS.DUPLICATE]: [DASHBOARD_DESIGN_OPERATION_FIELDS.ID],
  [DASHBOARD_DESIGN_OPERATION_KINDS.PAGE]: [],
}

export const DASHBOARD_DESIGN_OPERATION_CHANGES: Record<
  DashboardDesignOperationKind,
  DashboardDesignOperationField[]
> = {
  [DASHBOARD_DESIGN_OPERATION_KINDS.INSERT]: [],
  [DASHBOARD_DESIGN_OPERATION_KINDS.UPDATE]: [
    DASHBOARD_DESIGN_OPERATION_FIELDS.SET,
    DASHBOARD_DESIGN_OPERATION_FIELDS.STYLE,
    DASHBOARD_DESIGN_OPERATION_FIELDS.PHONE,
    DASHBOARD_DESIGN_OPERATION_FIELDS.DARK,
  ],
  [DASHBOARD_DESIGN_OPERATION_KINDS.MOVE]: [],
  [DASHBOARD_DESIGN_OPERATION_KINDS.REMOVE]: [],
  [DASHBOARD_DESIGN_OPERATION_KINDS.DUPLICATE]: [],
  [DASHBOARD_DESIGN_OPERATION_KINDS.PAGE]: [
    DASHBOARD_DESIGN_OPERATION_FIELDS.STYLE,
    DASHBOARD_DESIGN_OPERATION_FIELDS.PREVIEW,
    DASHBOARD_DESIGN_OPERATION_FIELDS.FONTS,
    DASHBOARD_DESIGN_OPERATION_FIELDS.DARK,
    DASHBOARD_DESIGN_OPERATION_FIELDS.CSS,
  ],
}

export const DASHBOARD_DESIGN_LOOK_FIELDS: (keyof DashboardDesignLooks)[] = [
  DASHBOARD_DESIGN_OPERATION_FIELDS.STYLE,
  DASHBOARD_DESIGN_OPERATION_FIELDS.PHONE,
  DASHBOARD_DESIGN_OPERATION_FIELDS.DARK,
]

export const DASHBOARD_DESIGN_PAGE_SHIFTS: DashboardDesignShift[] = [
  {
    from: [DASHBOARD_DESIGN_OPERATION_FIELDS.STYLE],
    to: [DASHBOARD_DESIGN_OPERATION_FIELDS.STYLE],
    deep: true,
  },
  {
    from: [DASHBOARD_DESIGN_OPERATION_FIELDS.PREVIEW],
    to: [DASHBOARD_DESIGN_OPERATION_FIELDS.PREVIEW],
    deep: true,
  },
  {
    from: [DASHBOARD_DESIGN_OPERATION_FIELDS.FONTS],
    to: [DASHBOARD_DESIGN_OPERATION_FIELDS.FONTS],
    deep: true,
  },
  {
    from: [DASHBOARD_DESIGN_OPERATION_FIELDS.DARK],
    to: [DASHBOARD_DESIGN_OPERATION_FIELDS.DARK],
    deep: true,
  },
  {
    from: [DASHBOARD_DESIGN_OPERATION_FIELDS.CSS],
    to: [DASHBOARD_DESIGN_OPERATION_FIELDS.CSS],
    deep: true,
  },
]

export const DASHBOARD_DESIGN_OPERATIONS_MAX: number = 50

export const DASHBOARD_DESIGN_OPERATIONS_FIELD: string = 'operations'

export const DASHBOARD_DESIGN_IDS_LISTED: number = 20

export const DASHBOARD_DESIGN_ID_MESSAGE: string =
  'An id is lowercase letters, digits and hyphens, 63 characters at most, and starts with a letter or a digit.'

export const DASHBOARD_DESIGN_NULL_MESSAGE: string =
  'A null byte cannot be stored. Paste the text again without it.'

export const DASHBOARD_DESIGN_URL_PART_MESSAGE: string =
  'A variable in a link or an image address has to be the whole value, such as {{URL}}, not a part of it. Build the full address on your side and pass it as one value.'

export const DASHBOARD_DESIGN_DEEP_MESSAGE: string = `Blocks can sit ${DASHBOARD_DESIGN_DEPTH_MAX} deep at most. This one sits deeper.`

export const DASHBOARD_DESIGN_MANY_MESSAGE: string = `A design holds ${DASHBOARD_DESIGN_NODES_MAX} blocks at most. This one has more.`

export const DASHBOARD_DESIGN_ROW_MESSAGE: string =
  'A Row takes Column blocks only. Put this block inside a Column.'

export const DASHBOARD_DESIGN_COLUMN_MESSAGE: string =
  'A Column sits inside a Row only. Wrap it in a Row.'

export const DASHBOARD_DESIGN_JSON_MESSAGE: string = `The design is larger than ${DASHBOARD_DESIGN_JSON_MAX} characters as JSON. Take blocks or text out of it.`

export const DASHBOARD_DESIGN_FIELD: string = 'design'

export const DASHBOARD_DESIGN_HTML_FIELD: string = 'html'

export const DASHBOARD_DESIGN_TEXT_FIELD: string = 'text'

export const dashboardDesignHtmlMessage = (holder: string): string =>
  `The message this design makes is larger than a ${holder} can hold. Take blocks or text out of it.`

export const dashboardDesignHtmlGiven = (holder: string): string =>
  `Leave html out when you send design. The HTML of a ${holder} built from blocks is made from its design.`

export const dashboardDesignTextGiven = (holder: string): string =>
  `Leave text out when you send design. The plain text of a ${holder} built from blocks is made from its design.`

export const DASHBOARD_TEMPLATE_DESIGN_HOLDER: DashboardDesignHolder = {
  object: DASHBOARD_OBJECTS.TEMPLATE,
  refusal: DASHBOARD_REFUSALS.TEMPLATE_DESIGNED,
  written: DASHBOARD_REFUSALS.TEMPLATE_WRITTEN,
}

export const DASHBOARD_BROADCAST_DESIGN_HOLDER: DashboardDesignHolder = {
  object: DASHBOARD_OBJECTS.BROADCAST,
  refusal: DASHBOARD_REFUSALS.BROADCAST_DESIGNED,
  written: DASHBOARD_REFUSALS.BROADCAST_WRITTEN,
}

export const DASHBOARD_DESIGNED_BLANK: DashboardDesignedBody = {
  design: null,
  html: null,
  text: null,
}

export const dashboardDesignUrlMessage = (value: string): string =>
  `${value} is not a full web address. A link in an email needs one, such as https://example.com/page.`

export const dashboardDesignSchemeMessage = (scheme: string): string =>
  `An address that starts with ${scheme} is not allowed here. Use one of: ${DASHBOARD_DESIGN_URL_SCHEMES.join(', ')}`

export const dashboardDesignStyleMessage = (property: string): string =>
  `${property} cannot be set from a design. It takes: ${Object.keys(DASHBOARD_DESIGN_STYLE_PROPERTIES).join(', ')}.`

export const dashboardDesignValueMessage = (property: string, value: string): string =>
  `${value} is not a value ${property} takes.`

export const dashboardDesignIdMessage = (id: string): string =>
  `Two blocks have the id ${id}. An id names one block.`

export const dashboardDesignFieldMessage = (kind: DashboardDesignKind, field: string): string =>
  `A ${kind} block does not take ${field}.`

export const dashboardDesignNeededMessage = (kind: DashboardDesignKind, field: string): string =>
  `A ${kind} block needs ${field}.`

export const DASHBOARD_DESIGN_CLASS_MESSAGE: string =
  'A class is one name, or several with one space between them, such as hero or hero wide. A name starts with a letter or an underscore and holds letters, digits, hyphens and underscores.'

export const dashboardDesignClassTakenMessage = (name: string): string =>
  `${name} starts with ${DASHBOARD_DESIGN_RULE_PREFIX}, which is how the classes made for the phone and dark mode rules start. Give it another name.`

export const dashboardDesignPhoneMessage = (property: string): string =>
  `${property} cannot be set for phones. It takes: ${DASHBOARD_DESIGN_PHONE_PROPERTIES.join(', ')}.`

export const dashboardDesignDarkMessage = (property: string): string =>
  `${property} cannot be set for dark mode. It takes: ${DASHBOARD_DESIGN_DARK_PROPERTIES.join(', ')}.`

export const dashboardDesignCssMessage = (found: string): string =>
  `The CSS of an email cannot hold ${found}. Take it out.`

export const dashboardDesignRuleIdMessage = (id: string): string =>
  `A block with the id ${id} cannot take ${DASHBOARD_DESIGN_RULE_FIELDS.join(', ')}, because ${dashboardDesignRuleClass(id)} is the class of the page itself. Give the block another id.`

export const DASHBOARD_DESIGN_NOTES: Record<keyof DashboardDesignBlock, string> = {
  kind: 'What the block is. `Section`, `Row`, `Column` and `Container` hold other blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline` hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own that goes into the message as it is.',
  id: 'A name for the block that no other block of the design has: lowercase letters, digits and hyphens. Leave it out and the block gets one.',
  style:
    'CSS for the block, by property name, such as `{ "fontSize": "16px", "color": "#111111" }`. Only properties that work in mail are taken.',
  align: 'Where the block sits across its line: `left`, `center` or `right`.',
  className: `Class names for the block, one or several with one space between them, such as \`hero wide\`, ${DASHBOARD_DESIGN_CLASS_MAX} characters at most. The \`css\` of the design reaches the block by them. A name cannot start with \`${DASHBOARD_DESIGN_RULE_PREFIX}\`.`,
  only: 'The one kind of screen the block shows on: `desktop` hides it on a phone, and `phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.',
  phone: `CSS that takes the place of the style of the block on a phone, a screen up to ${DASHBOARD_DESIGN_PHONE_BREAKPOINT} pixels wide, by property name, such as \`{ "fontSize": "14px", "padding": "12px" }\`. It takes: ${DASHBOARD_DESIGN_PHONE_PROPERTIES.join(', ')}.`,
  dark: `Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as \`{ "color": "#f4f4f5" }\`. It takes: ${DASHBOARD_DESIGN_DARK_PROPERTIES.join(', ')}.`,
  text: `The words of a block that holds text, up to ${DASHBOARD_DESIGN_TEXT_MAX} characters. \`{{NAME}}\` marks a variable. A \`Markdown\` block takes Markdown here, a \`CodeBlock\` takes the code and an \`Html\` block takes its HTML, up to ${DASHBOARD_DESIGN_HTML_MAX} characters.`,
  children:
    'The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only.',
  href: 'Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`.',
  target: 'Where the link opens: `_blank` for a new tab or `_self`. Without it, `_blank`.',
  src: 'The address of the picture of an `Img`: a full address, or one variable as the whole value.',
  alt: 'What the picture of an `Img` shows, in words, for someone who cannot see it.',
  width: 'The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`.',
  height: 'The height of an `Img`: a number of pixels, or a length.',
  valign: 'Where the content of a `Column` sits: `top`, `middle` or `bottom`.',
  as: 'The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.',
  language:
    'The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text.',
  theme:
    'The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`.',
  lineNumbers: 'Whether a `CodeBlock` numbers its lines.',
  stack: '`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it.',
}

export const DASHBOARD_DESIGN_ID_NOTE: string =
  'The id of the block. No other block of the design has it.'

export const DASHBOARD_DESIGN_PAGE_NOTES: Record<keyof DashboardDesign, string> = {
  preview:
    'The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable.',
  style:
    'CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own.',
  dark: `Colours for the whole message for a reader in dark mode, by property name: \`backgroundColor\` fills the page, and \`color\` and \`borderColor\` go to the content. It takes: ${DASHBOARD_DESIGN_DARK_PROPERTIES.join(', ')}.`,
  fonts: `Fonts the message loads from an address of your own, ${DASHBOARD_DESIGN_FONTS_MAX} at most. A block or the page uses one by naming its \`family\` in \`fontFamily\`, and gets its \`fallback\` added for the mail apps that load no web fonts.`,
  css: `CSS of your own for the whole message, up to ${DASHBOARD_DESIGN_CSS_MAX} characters. It goes into the head after the rules the design makes, and reaches a block by its \`className\`. A rule that has to beat the style a block carries needs \`!important\`. ${DASHBOARD_DESIGN_CSS_BANNED.map((banned) => `\`${banned}\``).join(', ')} are refused.`,
  body: 'The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most.',
}

export const DASHBOARD_DESIGN_FONT_FIELD_NOTES: Record<keyof DashboardDesignFont, string> = {
  family:
    'The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`.',
  fallback:
    'The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has.',
  url: 'The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable.',
  format: 'The format of the file: `woff2`, `woff`, `truetype` or `opentype`.',
  weight: `The weight this file holds: a number from ${DASHBOARD_DESIGN_FONT_WEIGHT_MIN} to ${DASHBOARD_DESIGN_FONT_WEIGHT_MAX} in hundreds, \`normal\` or \`bold\`, or for a variable font the lightest and the heaviest it draws, such as \`100 900\`. Without it, ${DASHBOARD_DESIGN_FONT_WEIGHT_NUMBERS.normal}.`,
  style: 'The style this file holds: `normal` or `italic`. Without it, `normal`.',
}

export const DASHBOARD_DESIGN_FONT_NAME_MESSAGE: string =
  'A font family is one name, such as Inter or Acme Sans: letters, digits, spaces and hyphens, 64 characters at most. The fonts to fall back on go in fallback.'

export const DASHBOARD_DESIGN_FONT_FALLBACK_MESSAGE: string =
  'A fallback is font names with commas between them, such as Helvetica, Arial, sans-serif.'

export const DASHBOARD_DESIGN_FONT_VARIABLE_MESSAGE: string =
  'The address of a font cannot be a variable. Give the full https address of the font file.'

export const DASHBOARD_DESIGN_FONT_WEIGHT_MESSAGE: string = `A font weight is a number from ${DASHBOARD_DESIGN_FONT_WEIGHT_MIN} to ${DASHBOARD_DESIGN_FONT_WEIGHT_MAX} in hundreds, normal or bold, or for a variable font two of those numbers, the lighter first, such as 100 900.`

export const dashboardDesignFontUrlMessage = (value: string): string =>
  `${value} is not a full web address. A font is loaded from one, such as https://cdn.example.com/fonts/inter.woff2.`

export const dashboardDesignFontSchemeMessage = (scheme: string): string =>
  `An address that starts with ${scheme} is not allowed for a font. Use one that starts with ${DASHBOARD_DESIGN_FONT_SCHEME}`

export const dashboardDesignFontTwiceMessage = (
  family: string,
  weight: string,
  style: string,
): string =>
  `${family} is listed twice with the weight ${weight} and the style ${style}. List a family once for each weight and style.`

export const DASHBOARD_DESIGN_OPERATION_NOTES: Record<keyof DashboardDesignOperation, string> = {
  op: 'What to do: `insert` adds a block, `update` changes one, `move` puts one somewhere else, `remove` takes one out with everything inside it, `duplicate` copies one right after itself with new ids, and `page` changes the style, the dark mode colours, the preview, the fonts or the CSS of the whole message.',
  id: 'For `update`, `move`, `remove` and `duplicate`: the id of the block.',
  block:
    'For `insert`: the block to add, shaped like a block of the `body` of a design, with `children` when it holds other blocks. Without an `id` it gets one.',
  parent:
    'For `insert` and `move`: the id of the block that takes it, which is a `Section`, a `Row`, a `Column` or a `Container`. Leave it out, or give `null`, for the top level of the message.',
  index:
    'For `insert` and `move`: where the block ends up among the blocks of its parent, counted from 0. Leave it out for the end.',
  set: 'For `update`: the fields of the block to change, by name. A field set to `null` is taken off the block. `kind`, `id` and `children` cannot be changed, and `style`, `phone` and `dark` have fields of their own in the operation.',
  style:
    'For `update` and `page`: CSS to merge into the style of the block or of the whole message, by property name. A property set to `null` is taken out.',
  preview:
    'For `page`: the line a mail app shows beside the subject before the message is opened. `null` takes it out.',
  fonts:
    'For `page`: the fonts of the message as the whole list, each shaped like a font of a design. `null` takes them all out.',
  phone:
    'For `update`: CSS to merge into the phone style of the block, by property name. A property set to `null` is taken out.',
  dark: 'For `update` and `page`: colours to merge into the dark mode colours of the block or of the whole message, by property name. A property set to `null` is taken out.',
  css: 'For `page`: the CSS of the whole message, as the whole text. `null` takes it out.',
}

export const DASHBOARD_DESIGN_OPERATIONS_NOTE: string = `What to change, in order: 1 to ${DASHBOARD_DESIGN_OPERATIONS_MAX} operations. Each one works on the design the one before it left, and the design has to hold after each. When one is refused, nothing is saved.`

export const DASHBOARD_DESIGN_INSIDE_MESSAGE: string =
  'A block cannot move into itself or into a block inside it.'

export const dashboardDesignOperationNeededMessage = (
  kind: DashboardDesignOperationKind,
  field: DashboardDesignOperationField,
): string => `The ${kind} operation needs ${field}.`

export const dashboardDesignOperationFieldMessage = (
  kind: DashboardDesignOperationKind,
  field: DashboardDesignOperationField,
): string => `The ${kind} operation does not take ${field}.`

export const dashboardDesignOperationIdleMessage = (
  kind: DashboardDesignOperationKind,
  fields: DashboardDesignOperationField[],
): string => `The ${kind} operation changes nothing as it is. Give it one of: ${fields.join(', ')}.`

export const dashboardDesignNoBlockMessage = (id: string, known: string[]): string => {
  if (known.length === 0) return `No block has the id ${id}. This design has no blocks yet.`
  const shown = known.slice(0, DASHBOARD_DESIGN_IDS_LISTED).join(', ')
  const rest = known.length - DASHBOARD_DESIGN_IDS_LISTED
  return `No block has the id ${id}. The ids in this design are: ${shown}${rest > 0 ? ` and ${rest} more` : ''}.`
}

export const dashboardDesignNoRoomMessage = (id: string, kind: DashboardDesignKind): string =>
  `The block ${id} is of the kind ${kind}, which holds no other blocks. Name a block of one of these kinds: ${DASHBOARD_DESIGN_CONTAINER_KINDS.join(', ')}. Leave parent out for the top level of the message.`

export const dashboardDesignNoPositionMessage = (last: number): string =>
  `The last place there is ${last}. Leave index out to put the block at the end.`
