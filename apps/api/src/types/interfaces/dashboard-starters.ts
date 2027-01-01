import type {
  DashboardDesign,
  DashboardDesignedInput,
} from '#api/types/interfaces/dashboard-design'
import type {
  DashboardStarterAudience,
  DashboardStarterCategory,
  DashboardStarterLayout,
  DashboardStarterPanel,
  DashboardStarterPart,
  DashboardStarterStyle,
  DashboardStarterTone,
  DashboardStarterVariableKind,
} from '#api/types/types/dashboard-starters'

export interface DashboardStarterCategories {
  ACCOUNT: 'account'
  COMMERCE: 'commerce'
  NOTIFY: 'notify'
  MARKETING: 'marketing'
  EVENTS: 'events'
  HOSPITALITY: 'hospitality'
  HEALTH: 'health'
  EDUCATION: 'education'
  REAL_ESTATE: 'real-estate'
  NONPROFIT: 'nonprofit'
  TRAVEL: 'travel'
  RECRUITING: 'recruiting'
  COMMUNITY: 'community'
}

export interface DashboardStarterStyles {
  MINIMAL: 'minimal'
  MODERN: 'modern'
  BOLD: 'bold'
  CLASSIC: 'classic'
  DARK: 'dark'
  SOFT: 'soft'
}

export interface DashboardStarterLayouts {
  STANDARD: 'standard'
  CENTERED: 'centered'
}

export interface DashboardStarterAudiences {
  TRANSACTIONAL: 'transactional'
  MARKETING: 'marketing'
}

export interface DashboardStarterPanels {
  BOXED: 'boxed'
  TINTED: 'tinted'
  RULED: 'ruled'
}

export interface DashboardStarterTones {
  LEAD: 'lead'
  BODY: 'body'
  MUTED: 'muted'
}

export interface DashboardStarterVariableKinds {
  TEXT: 'text'
  URL: 'url'
  IMAGE: 'image'
}

export interface DashboardStarterPartKinds {
  TEXT: 'text'
  DETAILS: 'details'
  ACTION: 'action'
  CODE: 'code'
  ITEMS: 'items'
  LINE_ITEMS: 'line-items'
  QUOTE: 'quote'
  IMAGE: 'image'
  DIVIDER: 'divider'
  NOTE: 'note'
  SIGN_OFF: 'sign-off'
  DATE: 'date'
  STATUS: 'status'
  LINK: 'link'
  CALLOUT: 'callout'
}

export interface DashboardStarterLink {
  text: string
  href: string
}

export interface DashboardStarterDetailRow {
  label: string
  value: string
  mono?: boolean
}

export interface DashboardStarterListItem {
  title: string
  text?: string
  href?: string
}

export interface DashboardStarterLineItem {
  name: string
  detail?: string
  amount: string
}

export interface DashboardStarterTextPart {
  part: DashboardStarterPartKinds['TEXT']
  id: string
  text: string
  tone?: DashboardStarterTone
}

export interface DashboardStarterDetailsPart {
  part: DashboardStarterPartKinds['DETAILS']
  id: string
  rows: DashboardStarterDetailRow[]
}

export interface DashboardStarterActionPart {
  part: DashboardStarterPartKinds['ACTION']
  id: string
  primary: DashboardStarterLink
  secondary?: DashboardStarterLink
}

export interface DashboardStarterCodePart {
  part: DashboardStarterPartKinds['CODE']
  id: string
  code: string
}

export interface DashboardStarterItemsPart {
  part: DashboardStarterPartKinds['ITEMS']
  id: string
  items: DashboardStarterListItem[]
  numbered?: boolean
}

export interface DashboardStarterLineItemsPart {
  part: DashboardStarterPartKinds['LINE_ITEMS']
  id: string
  items: DashboardStarterLineItem[]
  total: DashboardStarterDetailRow
}

export interface DashboardStarterQuotePart {
  part: DashboardStarterPartKinds['QUOTE']
  id: string
  text: string
  cite?: string
}

export interface DashboardStarterImagePart {
  part: DashboardStarterPartKinds['IMAGE']
  id: string
  src: string
  alt: string
  width?: number
  round?: boolean
}

export interface DashboardStarterDividerPart {
  part: DashboardStarterPartKinds['DIVIDER']
  id: string
}

export interface DashboardStarterNotePart {
  part: DashboardStarterPartKinds['NOTE']
  id: string
  text: string
}

export interface DashboardStarterSignOffPart {
  part: DashboardStarterPartKinds['SIGN_OFF']
  id: string
  text: string
}

export interface DashboardStarterDatePart {
  part: DashboardStarterPartKinds['DATE']
  id: string
  month: string
  day: string
  title: string
  text?: string
}

export interface DashboardStarterStatusPart {
  part: DashboardStarterPartKinds['STATUS']
  id: string
  steps: string[]
  current: number
}

export interface DashboardStarterLinkPart {
  part: DashboardStarterPartKinds['LINK']
  id: string
  text: string
  href: string
}

export interface DashboardStarterCalloutPart {
  part: DashboardStarterPartKinds['CALLOUT']
  id: string
  title?: string
  text: string
}

export interface DashboardStarterVariable {
  name: string
  label: string
  kind: DashboardStarterVariableKind
  default: string | null
}

export interface DashboardStarterSpec {
  slug: string
  name: string
  description: string
  category: DashboardStarterCategory
  layout: DashboardStarterLayout
  audience: DashboardStarterAudience
  defaultStyle: DashboardStarterStyle
  subject: string
  preview: string
  brand?: string
  eyebrow?: string
  headline: string
  parts: DashboardStarterPart[]
  footer: string
  footerLink?: DashboardStarterLink
  variables: DashboardStarterVariable[]
}

export interface DashboardStarterStylePalette {
  page: string
  card: string
  cardBorder: string
  mastheadRule: string
  hero: string
  heroText: string
  text: string
  body: string
  muted: string
  subtle: string
  rule: string
  strongRule: string
  accent: string
  highlight: string
  brandColor: string
  eyebrowColor: string
  button: string
  buttonText: string
  panelFill: string
  panelBorder: string
  panelRule: string
  panelEdge: string
  labelColor: string
  valueColor: string
}

export interface DashboardStarterStyleTokens extends DashboardStarterStylePalette {
  pagePadding: string
  cardRadius: number
  footerInCard: boolean
  gutter: number
  mastheadTop: number
  mastheadBottom: number
  headlineTop: number
  heroBottom: number
  contentTop: number
  contentBottom: number
  headingFamily: string
  bodyFamily: string
  monoFamily: string
  headingWeight: string
  headingSize: number
  headingLineHeight: number
  headingTracking: string
  bodySize: number
  bodyLineHeight: number
  leadSize: number
  leadLineHeight: number
  brandFamily: string
  brandSize: number
  brandWeight: string
  eyebrowFamily: string
  eyebrowSize: number
  eyebrowWeight: string
  eyebrowItalic: boolean
  buttonRadius: number
  buttonPadding: string
  buttonSize: number
  buttonWeight: string
  panel: DashboardStarterPanel
  panelRadius: number
  labelItalic: boolean
  valueFamily: string
  valueWeight: string
  trackWidth: number
}

export interface DashboardStarterCanvas {
  tokens: DashboardStarterStyleTokens
  centered: boolean
}

export interface DashboardStarterContent {
  design: DashboardDesign
  subject: string
  defaults: Record<string, string>
  variables: DashboardStarterVariable[]
}

export interface DashboardStarterWritten {
  design: DashboardDesign
  subject: string
}

export interface DashboardStarterInput extends DashboardDesignedInput {
  starter?: string
  style?: DashboardStarterStyle
}

export interface DashboardStarterTemplateInput extends DashboardStarterInput {
  subject: string
  defaults?: Record<string, string>
}

export interface DashboardStarterBroadcastInput extends DashboardStarterInput {
  subject: string
}
