import type {
  DashboardDesignAlign,
  DashboardDesignDevice,
  DashboardDesignFontFormat,
  DashboardDesignFontStyle,
  DashboardDesignFontWeight,
  DashboardDesignFontWeightRange,
  DashboardDesignHeading,
  DashboardDesignKind,
  DashboardDesignOperationKind,
  DashboardDesignStyle,
  DashboardDesignStyleChanges,
  DashboardDesignTarget,
  DashboardDesignValign,
} from '#api/types/types/dashboard-design'
import type { DashboardObjectName, DashboardRefusal } from '#api/types/types/dashboard-sets'

export interface DashboardDesignKinds {
  SECTION: 'Section'
  ROW: 'Row'
  COLUMN: 'Column'
  CONTAINER: 'Container'
  TEXT: 'Text'
  HEADING: 'Heading'
  BUTTON: 'Button'
  LINK: 'Link'
  IMG: 'Img'
  HR: 'Hr'
  MARKDOWN: 'Markdown'
  CODE_BLOCK: 'CodeBlock'
  CODE_INLINE: 'CodeInline'
  HTML: 'Html'
}

export interface DashboardDesignDevices {
  DESKTOP: 'desktop'
  PHONE: 'phone'
}

export interface DashboardDesignAligns {
  LEFT: 'left'
  CENTER: 'center'
  RIGHT: 'right'
}

export interface DashboardDesignValigns {
  TOP: 'top'
  MIDDLE: 'middle'
  BOTTOM: 'bottom'
}

export interface DashboardDesignHeadings {
  H1: 'h1'
  H2: 'h2'
  H3: 'h3'
  H4: 'h4'
  H5: 'h5'
  H6: 'h6'
}

export interface DashboardDesignTargets {
  BLANK: '_blank'
  SELF: '_self'
}

export interface DashboardDesignCodeLanguages {
  TEXT: 'text'
  BASH: 'bash'
  C: 'c'
  CPP: 'cpp'
  CSHARP: 'csharp'
  CSS: 'css'
  DIFF: 'diff'
  GO: 'go'
  GRAPHQL: 'graphql'
  HTML: 'html'
  HTTP: 'http'
  JAVA: 'java'
  JAVASCRIPT: 'javascript'
  JSON: 'json'
  JSX: 'jsx'
  KOTLIN: 'kotlin'
  MARKDOWN: 'markdown'
  PHP: 'php'
  PYTHON: 'python'
  RUBY: 'ruby'
  RUST: 'rust'
  SQL: 'sql'
  SWIFT: 'swift'
  TOML: 'toml'
  TSX: 'tsx'
  TYPESCRIPT: 'typescript'
  XML: 'xml'
  YAML: 'yaml'
}

export interface DashboardDesignCodeThemes {
  ONE_DARK: 'oneDark'
  ONE_LIGHT: 'oneLight'
  DRACULA: 'dracula'
  NORD: 'nord'
  VSC_DARK_PLUS: 'vscDarkPlus'
  VS: 'vs'
  GHCOLORS: 'ghcolors'
  MATERIAL_LIGHT: 'materialLight'
}

export interface DashboardDesignBlock {
  kind: DashboardDesignKind
  id: string
  style?: DashboardDesignStyle
  align?: DashboardDesignAlign
  className?: string
  only?: DashboardDesignDevice
  phone?: DashboardDesignStyle
  dark?: DashboardDesignStyle
  text?: string
  children?: DashboardDesignBlock[]
  href?: string
  target?: DashboardDesignTarget
  src?: string
  alt?: string
  width?: string | number
  height?: string | number
  valign?: DashboardDesignValign
  as?: DashboardDesignHeading
  language?: string
  theme?: string
  lineNumbers?: boolean
  stack?: boolean
}

export interface DashboardDesignFontFormats {
  WOFF2: 'woff2'
  WOFF: 'woff'
  TRUETYPE: 'truetype'
  OPENTYPE: 'opentype'
}

export interface DashboardDesignFontStyles {
  NORMAL: 'normal'
  ITALIC: 'italic'
}

export interface DashboardDesignFontWeights {
  NORMAL: 'normal'
  BOLD: 'bold'
}

export interface DashboardDesignFont {
  family: string
  fallback: string
  url: string
  format: DashboardDesignFontFormat
  weight?: number | DashboardDesignFontWeight | DashboardDesignFontWeightRange
  style?: DashboardDesignFontStyle
}

export interface DashboardDesign {
  preview?: string
  style?: DashboardDesignStyle
  dark?: DashboardDesignStyle
  fonts?: DashboardDesignFont[]
  css?: string
  body: DashboardDesignBlock[]
}

export interface DashboardDesignLooks {
  style?: DashboardDesignStyle
  phone?: DashboardDesignStyle
  dark?: DashboardDesignStyle
}

export interface DashboardDesignBlockDraft extends Omit<DashboardDesignBlock, 'id' | 'children'> {
  id?: string
  children?: DashboardDesignBlockDraft[]
}

export interface DashboardDesignDraft extends Omit<DashboardDesign, 'body'> {
  body: DashboardDesignBlockDraft[]
}

export interface DashboardDesignOperationKinds {
  INSERT: 'insert'
  UPDATE: 'update'
  MOVE: 'move'
  REMOVE: 'remove'
  DUPLICATE: 'duplicate'
  PAGE: 'page'
}

export interface DashboardDesignOperationFields {
  ID: 'id'
  BLOCK: 'block'
  PARENT: 'parent'
  INDEX: 'index'
  SET: 'set'
  STYLE: 'style'
  PREVIEW: 'preview'
  FONTS: 'fonts'
  PHONE: 'phone'
  DARK: 'dark'
  CSS: 'css'
}

export interface DashboardDesignBlockEntry extends Omit<DashboardDesignBlock, 'id' | 'children'> {
  id?: string
  children?: unknown[]
}

export interface DashboardDesignBlockChanges {
  align?: DashboardDesignAlign | null
  className?: string | null
  only?: DashboardDesignDevice | null
  text?: string | null
  href?: string | null
  target?: DashboardDesignTarget | null
  src?: string | null
  alt?: string | null
  width?: string | number | null
  height?: string | number | null
  valign?: DashboardDesignValign | null
  as?: DashboardDesignHeading | null
  language?: string | null
  theme?: string | null
  lineNumbers?: boolean | null
  stack?: boolean | null
}

export interface DashboardDesignOperation {
  op: DashboardDesignOperationKind
  id?: string
  block?: DashboardDesignBlockEntry
  parent?: string | null
  index?: number
  set?: DashboardDesignBlockChanges
  style?: DashboardDesignStyleChanges
  preview?: string | null
  fonts?: DashboardDesignFont[] | null
  phone?: DashboardDesignStyleChanges
  dark?: DashboardDesignStyleChanges
  css?: string | null
}

export interface DashboardDesignCompiled {
  html: string
  text: string
}

export interface DashboardDesignCompileOptions {
  marks?: boolean
}

export interface DashboardDesignHolder {
  object: DashboardObjectName
  refusal: DashboardRefusal
  written: DashboardRefusal
}

export interface DashboardDesignedBody {
  design: DashboardDesign | null
  html: string | null
  text: string | null
}

export interface DashboardDesignedInput {
  design?: DashboardDesignDraft | null
  html?: string | null
  text?: string | null
}
