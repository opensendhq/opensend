import type {
  DashboardDesignActions,
  DashboardDesignFontDraft,
  DashboardDesignImagePlace,
  DashboardDesignImageStates,
} from '@/types/interfaces/dashboard-design'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import {
  DASHBOARD_DESIGN_FONT_FORMATS,
  DASHBOARD_DESIGN_FONT_STYLES,
  DASHBOARD_DESIGN_IMAGE_PLACEHOLDER,
  DASHBOARD_DESIGN_KINDS,
} from '@repo/api/constants/dashboard-design'
import type {
  DashboardDesignFontFormat,
  DashboardDesignKind,
  DashboardDesignStyle,
} from '@repo/api/types/types/dashboard-design'

export const DASHBOARD_DESIGN_IMAGE_STATES: DashboardDesignImageStates = {
  NONE: 'none',
  VARIABLE: 'variable',
  HTTPS: 'https',
  OTHER: 'other',
}

export const DASHBOARD_DESIGN_IMAGE_NONE: DashboardDesignImagePlace = {
  state: DASHBOARD_DESIGN_IMAGE_STATES.NONE,
  host: '',
  src: '',
}

export const DASHBOARD_DESIGN_IMAGE_FILLED: string = 'Filled in when the email is sent.'

export const DASHBOARD_DESIGN_IMAGE_REUSE: string = 'Used in this email'

export const DASHBOARD_DESIGN_IMAGE_PREVIEW: string = 'How the image looks'

export const designImageUse = (src: string): string => `Use ${src}`

export const DASHBOARD_DESIGN_IMAGE_EMPTY: string = 'Paste the full address of an image.'

export const DASHBOARD_DESIGN_IMAGE_BROKEN: string = 'No image shows at this address.'

export const DASHBOARD_DESIGN_IMAGE_SCHEME: string = 'https:'

export const DASHBOARD_DESIGN_IMAGE_THUMB_CLASS: string =
  'bg-muted hover:border-foreground aria-pressed:border-foreground focus-visible:ring-ring size-10 cursor-pointer overflow-hidden rounded-md border outline-none focus-visible:ring-2'

export const designImageHost = (host: string): string => `On ${host}.`

export const DASHBOARD_DESIGN_FONTS_TITLE: string = 'Web fonts'

export const DASHBOARD_DESIGN_FONTS_HINT: string =
  'A font file on your own site or CDN. Apple Mail shows it. Gmail and Outlook show the fallback.'

export const DASHBOARD_DESIGN_FONTS_EMPTY: string = 'No web fonts yet'

export const DASHBOARD_DESIGN_FONTS_EMPTY_HINT: string = 'Add one below by its address.'

export const DASHBOARD_DESIGN_FONT_NAME_LABEL: string = 'Name'

export const DASHBOARD_DESIGN_FONT_NAME_PLACEHOLDER: string = 'Inter'

export const DASHBOARD_DESIGN_FONT_URL_LABEL: string = 'Address'

export const DASHBOARD_DESIGN_FONT_URL_PLACEHOLDER: string = 'https://cdn.example.com/inter.woff2'

export const DASHBOARD_DESIGN_FONT_FALLBACK_LABEL: string = 'Fallback'

export const DASHBOARD_DESIGN_FONT_WEIGHT_LABEL: string = 'Weight'

export const DASHBOARD_DESIGN_FONT_STYLE_LABEL: string = 'Style'

export const DASHBOARD_DESIGN_FONT_ADD: string = 'Add font'

export const DASHBOARD_DESIGN_FONT_FULL: string = 'A design loads four fonts at most.'

export const DASHBOARD_DESIGN_FONT_NAME_PROBLEM: string = 'Letters, digits, spaces and hyphens only.'

export const DASHBOARD_DESIGN_FONT_URL_PROBLEM: string = 'A full https address of the font file.'

export const DASHBOARD_DESIGN_FONT_TWICE: string = 'Listed already with that weight and style.'

export const DASHBOARD_DESIGN_FONT_GROUP: string = 'Your fonts'

export const DASHBOARD_DESIGN_FONT_REGULAR: string = '400'

export const DASHBOARD_DESIGN_FONT_FALLBACK: string = 'Arial, Helvetica, sans-serif'

export const DASHBOARD_DESIGN_FONT_EXTENSIONS: Record<string, DashboardDesignFontFormat> = {
  woff2: DASHBOARD_DESIGN_FONT_FORMATS.WOFF2,
  woff: DASHBOARD_DESIGN_FONT_FORMATS.WOFF,
  ttf: DASHBOARD_DESIGN_FONT_FORMATS.TRUETYPE,
  otf: DASHBOARD_DESIGN_FONT_FORMATS.OPENTYPE,
}

export const DASHBOARD_DESIGN_FONT_STYLE_OPTIONS: DesignSystemOption[] = [
  { value: DASHBOARD_DESIGN_FONT_STYLES.NORMAL, label: 'Upright', description: '' },
  { value: DASHBOARD_DESIGN_FONT_STYLES.ITALIC, label: 'Italic', description: '' },
]

export const DASHBOARD_DESIGN_FONT_DRAFT: DashboardDesignFontDraft = {
  family: '',
  url: '',
  fallback: DASHBOARD_DESIGN_FONT_FALLBACK,
  weight: DASHBOARD_DESIGN_FONT_REGULAR,
  style: DASHBOARD_DESIGN_FONT_STYLES.NORMAL,
}

export const designFontRemove = (family: string): string => `Remove ${family}`

export const designFontLinked = (fallback: string): string =>
  `Loaded from your address. Where it does not load, ${fallback} shows.`

export const designFontLine = (weight: string, style: string): string => `${weight}, ${style}`

export const DASHBOARD_DESIGN_ACTIONS: DashboardDesignActions = {
  DUPLICATE: 'duplicate',
  REMOVE: 'remove',
  MOVE_UP: 'move-up',
  MOVE_DOWN: 'move-down',
  SELECT_PARENT: 'select-parent',
}

export const DASHBOARD_DESIGN_DRAG_NEW: string = 'application/x-design-block'

export const DASHBOARD_DESIGN_DRAG_MOVE: string = 'application/x-design-move'

export const DASHBOARD_DESIGN_ID_LEAD: string = 'b'

export const DASHBOARD_DESIGN_ID_RADIX: number = 36

export const DASHBOARD_DESIGN_ID_FROM: number = 2

export const DASHBOARD_DESIGN_ID_TO: number = 10

export const DASHBOARD_DESIGN_NEW_TEXT: string = 'Text'

export const DASHBOARD_DESIGN_NEW_HEADING: string = 'Heading'

export const DASHBOARD_DESIGN_NEW_BUTTON: string = 'Button'

export const DASHBOARD_DESIGN_NEW_LINK: string = 'Link'

export const DASHBOARD_DESIGN_NEW_HREF: string = 'https://example.com'

export const DASHBOARD_DESIGN_NEW_HTML: string = '<p>Your own HTML goes here.</p>'

export const DASHBOARD_DESIGN_NEW_BUTTON_STYLE: DashboardDesignStyle = {
  backgroundColor: '#18181b',
  color: '#ffffff',
  padding: '12px 20px',
  borderRadius: '8px',
  fontWeight: '600',
  textDecoration: 'none',
}

export const DASHBOARD_DESIGN_NEW_IMAGE: string = DASHBOARD_DESIGN_IMAGE_PLACEHOLDER

export const DASHBOARD_DESIGN_NEW_TEXTS: Partial<Record<DashboardDesignKind, string>> = {
  [DASHBOARD_DESIGN_KINDS.HEADING]: DASHBOARD_DESIGN_NEW_HEADING,
  [DASHBOARD_DESIGN_KINDS.BUTTON]: DASHBOARD_DESIGN_NEW_BUTTON,
  [DASHBOARD_DESIGN_KINDS.LINK]: DASHBOARD_DESIGN_NEW_LINK,
  [DASHBOARD_DESIGN_KINDS.HTML]: DASHBOARD_DESIGN_NEW_HTML,
}

export const DASHBOARD_DESIGN_LINK_KINDS: DashboardDesignKind[] = [
  DASHBOARD_DESIGN_KINDS.BUTTON,
  DASHBOARD_DESIGN_KINDS.LINK,
]
