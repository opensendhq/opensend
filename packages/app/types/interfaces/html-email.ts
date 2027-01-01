import type {
  CssMistakeKind,
  CssRuleKind,
  EmailClientSupport,
  HtmlEmailCheckId,
  HtmlEmailLinkKind,
  HtmlEmailPictureKind,
  HtmlTokenKind,
} from '@/types/types/html-email'
import type { SiteToolFindingKind } from '@/types/types/site-tools'

export interface HtmlTokenKinds {
  OPEN: 'open'
  CLOSE: 'close'
  TEXT: 'text'
  COMMENT: 'comment'
  DOCTYPE: 'doctype'
}

export interface HtmlAttribute {
  name: string
  value: string
  at: number
}

export interface HtmlToken {
  kind: HtmlTokenKind
  name: string
  attributes: HtmlAttribute[]
  start: number
  end: number
  closed: boolean
}

export interface HtmlTag {
  name: string
  attributes: HtmlAttribute[]
  end: number
  closed: boolean
}

export interface HtmlAttributeRead {
  attribute: HtmlAttribute | null
  end: number
  closed: boolean
}

export interface HtmlSpan {
  from: number
  to: number
}

export interface CssRuleKinds {
  RULE: 'rule'
  AT: 'at'
}

export interface CssMistakeKinds {
  UNCLOSED: 'unclosed'
  STRAY: 'stray'
  NO_COLON: 'no-colon'
  COMMENT: 'comment'
}

export interface CssDeclaration {
  name: string
  value: string
  at: number
  end: number
}

export interface CssRule {
  kind: CssRuleKind
  prelude: string
  at: number
  nested: boolean
  conditional: boolean
  declarations: CssDeclaration[]
}

export interface CssMistake {
  kind: CssMistakeKind
  at: number
}

export interface CssSheet {
  rules: CssRule[]
  mistakes: CssMistake[]
}

export interface CssCommentless {
  css: string
  unclosed: number | null
}

export interface EmailSupports {
  YES: 'yes'
  PART: 'part'
  NO: 'no'
}

export interface EmailClients {
  GMAIL: 'gmail'
  OUTLOOK_WINDOWS: 'outlookWindows'
  OUTLOOK: 'outlook'
  APPLE: 'apple'
  YAHOO: 'yahoo'
}

export interface EmailFeatureFinds {
  properties?: string[]
  values?: string[]
  functions?: string[]
  units?: string[]
  negative?: boolean
  inside?: string[]
  outside?: string[]
  rules?: string[]
  media?: string[]
  selectors?: string[]
  nested?: boolean
  tags?: string[]
  stylesheet?: boolean
  attributes?: string[]
  anchors?: boolean
  pictures?: string[]
}

export interface EmailFeature {
  id: string
  name: string
  tested: string
  support: EmailClientSupport
  finds: EmailFeatureFinds
  advice: () => string
}

export interface HtmlEmailPictureKinds {
  OUTSIDE: 'outside'
  DATA: 'data'
  CID: 'cid'
  PLACEHOLDER: 'placeholder'
  NONE: 'none'
  LOCAL: 'local'
}

export interface HtmlEmailLinkKinds {
  WEB: 'web'
  OTHER: 'other'
  PLACEHOLDER: 'placeholder'
  ANCHOR: 'anchor'
  NONE: 'none'
  SCRIPT: 'script'
  LOCAL: 'local'
}

export interface HtmlEmailPlace extends HtmlSpan {
  line: number
  column: number
}

export interface HtmlEmailPicture extends HtmlSpan {
  kind: HtmlEmailPictureKind
  src: string
  alt: string | null
  sized: boolean
  hidden: boolean
}

export interface HtmlEmailLink extends HtmlSpan {
  kind: HtmlEmailLinkKind
  href: string
  text: string
}

export interface HtmlEmailContrast extends HtmlSpan {
  color: string
  ground: string
  ratio: number
}

export interface HtmlEmailStyleBlock extends HtmlSpan {
  css: string
  sheet: CssSheet
  inHead: boolean
}

export interface HtmlEmailInline extends HtmlSpan {
  element: string
  declarations: CssDeclaration[]
  hidden: boolean
}

export interface HtmlEmailDocument {
  doctype: boolean
  html: boolean
  head: boolean
  body: boolean
  lang: string | null
  title: string | null
  charset: string | null
  viewport: boolean
}

export interface HtmlEmailScan {
  html: string
  tokens: HtmlToken[]
  starts: number[]
  document: HtmlEmailDocument
  tags: HtmlToken[]
  pictures: HtmlEmailPicture[]
  grounds: HtmlEmailPicture[]
  links: HtmlEmailLink[]
  styles: HtmlEmailStyleBlock[]
  inline: HtmlEmailInline[]
  layoutTables: HtmlSpan[]
  contrasts: HtmlEmailContrast[]
  unclosed: HtmlSpan[]
  words: number
  firstText: string
}

export interface HtmlEmailElement {
  name: string
  hidden: boolean
  color: string | null
  ground: string | null
  size: number
  bold: boolean
}

export interface HtmlEmailTable extends HtmlSpan {
  layout: boolean
}

export interface HtmlEmailFeatureUse {
  feature: EmailFeature
  places: HtmlEmailPlace[]
}

export interface HtmlEmailFinding {
  id: HtmlEmailCheckId
  kind: SiteToolFindingKind
  spans: HtmlSpan[]
  values: HtmlEmailValues
}

export interface HtmlEmailProblem {
  id: HtmlEmailCheckId
  kind: SiteToolFindingKind
  places: HtmlEmailPlace[]
  values: HtmlEmailValues
}

export interface HtmlEmailReport {
  bytes: number
  transit: number
  problems: HtmlEmailProblem[]
  features: HtmlEmailFeatureUse[]
  scan: HtmlEmailScan
}

export interface HtmlEmailList {
  ordered: boolean
  next: number
}

export interface HtmlEmailSkip {
  name: string
  depth: number
}

export interface HtmlEmailTextLink {
  href: string
  from: number
}

export interface HtmlEmailTextRow {
  beside: boolean
  filled: number
  pending: number
  from: number
  line: number
}

export interface HtmlEmailCheckIds {
  SIZE_FINE: 'size-fine'
  SIZE_NEAR: 'size-near'
  SIZE_OVER: 'size-over'
  STYLE_FINE: 'style-fine'
  STYLE_OVER: 'style-over'
  STYLE_BODY: 'style-body'
  STYLE_MISTAKE: 'style-mistake'
  STYLE_SYNTAX: 'style-syntax'
  INLINE_SYNTAX: 'inline-syntax'
  GMAIL_PROPERTIES: 'gmail-properties'
  SCRIPT: 'script'
  IFRAME: 'iframe'
  HANDLERS: 'handlers'
  UNCLOSED: 'unclosed'
  PICTURES_FINE: 'pictures-fine'
  PICTURE_ADDRESS: 'picture-address'
  PICTURE_ALT: 'picture-alt'
  PICTURE_WIDTH: 'picture-width'
  PICTURE_HTTP: 'picture-http'
  PICTURE_MOSTLY: 'picture-mostly'
  LINKS_FINE: 'links-fine'
  LINK_NONE: 'link-none'
  LINK_LOCAL: 'link-local'
  LINK_SCRIPT: 'link-script'
  LINK_HTTP: 'link-http'
  LINK_OTHER: 'link-other'
  LINK_SHORT: 'link-short'
  LINK_NAMELESS: 'link-nameless'
  UNSUBSCRIBE_MISSING: 'unsubscribe-missing'
  UNSUBSCRIBE_THERE: 'unsubscribe-there'
  FRAGMENT: 'fragment'
  DOCTYPE: 'doctype'
  LANG: 'lang'
  TITLE: 'title'
  CHARSET: 'charset'
  CHARSET_OTHER: 'charset-other'
  VIEWPORT: 'viewport'
  PREVIEW: 'preview'
  PREVIEW_BROWSER: 'preview-browser'
  TABLE_ROLE: 'table-role'
  CONTRAST: 'contrast'
  PLACEHOLDERS: 'placeholders'
}

export interface HtmlEmailValues {
  count: string
  size: string
  transit: string
  limit: string
  names: string
  words: string
  shown: string
  host: string
  charset: string
  text: string
  color: string
  ground: string
  ratio: string
}

export interface HtmlEmailCheckText {
  title: (values: HtmlEmailValues) => string
  line?: (values: HtmlEmailValues) => string
}

export interface HtmlEmailFeatureIndex {
  properties: Map<string, EmailFeature[]>
  functions: Map<string, EmailFeature[]>
  tags: Map<string, EmailFeature[]>
  attributes: Map<string, EmailFeature[]>
  rules: Map<string, EmailFeature[]>
  units: EmailFeature[]
  media: EmailFeature[]
  selectors: EmailFeature[]
  nested: EmailFeature[]
  anchors: EmailFeature[]
  pictures: EmailFeature[]
}
