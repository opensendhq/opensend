import {
  DASHBOARD_UNSUBSCRIBE_LABEL,
  DASHBOARD_UNSUBSCRIBE_SLOT,
} from '#api/constants/dashboard-broadcasts'
import type {
  DashboardStarterAudiences,
  DashboardStarterCategories,
  DashboardStarterLayouts,
  DashboardStarterPanels,
  DashboardStarterPartKinds,
  DashboardStarterStyles,
  DashboardStarterTones,
  DashboardStarterVariableKinds,
} from '#api/types/interfaces/dashboard-starters'
import type {
  DashboardStarterCategory,
  DashboardStarterStyle,
} from '#api/types/types/dashboard-starters'

export const DASHBOARD_STARTER_CATEGORIES: DashboardStarterCategories = {
  ACCOUNT: 'account',
  COMMERCE: 'commerce',
  NOTIFY: 'notify',
  MARKETING: 'marketing',
  EVENTS: 'events',
  HOSPITALITY: 'hospitality',
  HEALTH: 'health',
  EDUCATION: 'education',
  REAL_ESTATE: 'real-estate',
  NONPROFIT: 'nonprofit',
  TRAVEL: 'travel',
  RECRUITING: 'recruiting',
  COMMUNITY: 'community',
}

export const DASHBOARD_STARTER_CATEGORY_ORDER: DashboardStarterCategory[] = [
  DASHBOARD_STARTER_CATEGORIES.ACCOUNT,
  DASHBOARD_STARTER_CATEGORIES.COMMERCE,
  DASHBOARD_STARTER_CATEGORIES.NOTIFY,
  DASHBOARD_STARTER_CATEGORIES.MARKETING,
  DASHBOARD_STARTER_CATEGORIES.EVENTS,
  DASHBOARD_STARTER_CATEGORIES.HOSPITALITY,
  DASHBOARD_STARTER_CATEGORIES.HEALTH,
  DASHBOARD_STARTER_CATEGORIES.EDUCATION,
  DASHBOARD_STARTER_CATEGORIES.REAL_ESTATE,
  DASHBOARD_STARTER_CATEGORIES.NONPROFIT,
  DASHBOARD_STARTER_CATEGORIES.TRAVEL,
  DASHBOARD_STARTER_CATEGORIES.RECRUITING,
  DASHBOARD_STARTER_CATEGORIES.COMMUNITY,
]

export const DASHBOARD_STARTER_STYLES: DashboardStarterStyles = {
  MINIMAL: 'minimal',
  MODERN: 'modern',
  BOLD: 'bold',
  CLASSIC: 'classic',
  DARK: 'dark',
  SOFT: 'soft',
}

export const DASHBOARD_STARTER_STYLE_ORDER: DashboardStarterStyle[] = [
  DASHBOARD_STARTER_STYLES.MINIMAL,
  DASHBOARD_STARTER_STYLES.MODERN,
  DASHBOARD_STARTER_STYLES.BOLD,
  DASHBOARD_STARTER_STYLES.CLASSIC,
  DASHBOARD_STARTER_STYLES.DARK,
  DASHBOARD_STARTER_STYLES.SOFT,
]

export const DASHBOARD_STARTER_STYLE_DESCRIPTIONS: Record<DashboardStarterStyle, string> = {
  [DASHBOARD_STARTER_STYLES.MINIMAL]:
    'The house look: a white card on pale grey, system type and a black button.',
  [DASHBOARD_STARTER_STYLES.MODERN]:
    'Ink teal on warm grey, with a header bar and tinted detail panels.',
  [DASHBOARD_STARTER_STYLES.BOLD]:
    'A vermilion poster block, a heavy headline and square black buttons.',
  [DASHBOARD_STARTER_STYLES.CLASSIC]:
    'Stationery: serif type on warm paper, a double rule and an oxblood button.',
  [DASHBOARD_STARTER_STYLES.DARK]:
    'Near black, with lime actions and references set in a monospace face.',
  [DASHBOARD_STARTER_STYLES.SOFT]:
    'Cream and sage, rounded panels, friendly type and pill buttons.',
}

export const DASHBOARD_STARTER_LAYOUTS: DashboardStarterLayouts = {
  STANDARD: 'standard',
  CENTERED: 'centered',
}

export const DASHBOARD_STARTER_AUDIENCES: DashboardStarterAudiences = {
  TRANSACTIONAL: 'transactional',
  MARKETING: 'marketing',
}

export const DASHBOARD_STARTER_PANELS: DashboardStarterPanels = {
  BOXED: 'boxed',
  TINTED: 'tinted',
  RULED: 'ruled',
}

export const DASHBOARD_STARTER_TONES: DashboardStarterTones = {
  LEAD: 'lead',
  BODY: 'body',
  MUTED: 'muted',
}

export const DASHBOARD_STARTER_VARIABLE_KINDS: DashboardStarterVariableKinds = {
  TEXT: 'text',
  URL: 'url',
  IMAGE: 'image',
}

export const DASHBOARD_STARTER_PART_KINDS: DashboardStarterPartKinds = {
  TEXT: 'text',
  DETAILS: 'details',
  ACTION: 'action',
  CODE: 'code',
  ITEMS: 'items',
  LINE_ITEMS: 'line-items',
  QUOTE: 'quote',
  IMAGE: 'image',
  DIVIDER: 'divider',
  NOTE: 'note',
  SIGN_OFF: 'sign-off',
  DATE: 'date',
  STATUS: 'status',
  LINK: 'link',
  CALLOUT: 'callout',
}

export const DASHBOARD_STARTER_FRAME_WIDTH: string = '100%'

export const DASHBOARD_STARTER_FRAME_MAX_WIDTH: string = '600px'

export const DASHBOARD_STARTER_FRAME_PIXELS: number = 600

export const DASHBOARD_STARTER_LABEL_COLUMN_WIDTH: string = '36%'

export const DASHBOARD_STARTER_AMOUNT_COLUMN_WIDTH: string = '32%'

export const DASHBOARD_STARTER_TILE_WIDTH: string = '72px'

export const DASHBOARD_STARTER_NUMBER_COLUMN_WIDTH: string = '44px'

export const DASHBOARD_STARTER_NUMBER_DIGITS: number = 2

export const DASHBOARD_STARTER_NUMBER_PAD: string = '0'

export const DASHBOARD_STARTER_ROUND_RADIUS: string = '50%'

export const DASHBOARD_STARTER_MONTH_TRACKING: string = '0.08em'

export const DASHBOARD_STARTER_SMALL_SIZE: string = '13px'

export const DASHBOARD_STARTER_SMALL_LINE_HEIGHT: string = '20px'

export const DASHBOARD_STARTER_FOOTER_SIZE: string = '12px'

export const DASHBOARD_STARTER_FOOTER_LINE_HEIGHT: string = '18px'

export const DASHBOARD_STARTER_CODE_SIZE: string = '32px'

export const DASHBOARD_STARTER_CODE_TRACKING: string = '0.32em'

export const DASHBOARD_STARTER_PILL_RADIUS: number = 999

export const DASHBOARD_STARTER_CODE_PADDING: string = '22px 18px'

export const DASHBOARD_STARTER_TIGHT_GAP: string = '0 0 12px'

export const DASHBOARD_STARTER_PANEL_INSET: number = 16

export const DASHBOARD_STARTER_CELL_PADDING: number = 12

export const DASHBOARD_STARTER_MARKETING_ADDRESS: string = '{{senderAddress}}'

export const DASHBOARD_STARTER_MARKETING_UNSUBSCRIBE_HREF: string = DASHBOARD_UNSUBSCRIBE_SLOT

export const DASHBOARD_STARTER_MARKETING_UNSUBSCRIBE_TEXT: string = DASHBOARD_UNSUBSCRIBE_LABEL

export const DASHBOARD_STARTER_CACHE_SEPARATOR: string = ':'

export const DASHBOARD_STARTER_BORDER_SIDES: string[] = [
  'borderTop',
  'borderBottom',
  'borderLeft',
  'borderRight',
  'border',
]

export const DASHBOARD_STARTER_BORDER_COLOUR: RegExp = /^\S+\s+\S+\s+(\S+)$/
