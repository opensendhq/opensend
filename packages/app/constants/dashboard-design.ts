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
import { m } from '@repo/messages/paraglide/messages'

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

export const DASHBOARD_DESIGN_IMAGE_FILLED = (): string => m['dashboard.design.imageFilled']()

export const DASHBOARD_DESIGN_IMAGE_REUSE = (): string => m['dashboard.design.imageReuse']()

export const DASHBOARD_DESIGN_IMAGE_PREVIEW = (): string => m['dashboard.design.imagePreview']()

export const designImageUse = (src: string): string => m['dashboard.design.designImageUse']({ src })

export const DASHBOARD_DESIGN_IMAGE_EMPTY = (): string => m['dashboard.design.imageEmpty']()

export const DASHBOARD_DESIGN_IMAGE_BROKEN = (): string => m['dashboard.design.imageBroken']()

export const DASHBOARD_DESIGN_IMAGE_PREVIEW_CLASS: string =
  'bg-muted max-h-28 w-full rounded-md border object-contain'

export const DASHBOARD_DESIGN_IMAGE_WAITING_CLASS: string = 'bg-muted h-28 w-full rounded-md border'

export const DASHBOARD_DESIGN_IMAGE_SCHEME: string = 'https:'

export const DASHBOARD_DESIGN_IMAGE_THUMB_CLASS: string =
  'bg-muted hover:border-foreground aria-pressed:border-foreground focus-visible:ring-ring size-10 cursor-pointer overflow-hidden rounded-md border outline-none focus-visible:ring-2'

export const designImageHost = (host: string): string =>
  m['dashboard.design.designImageHost']({ host })

export const DASHBOARD_DESIGN_FONTS_TITLE = (): string => m['dashboard.design.fontsTitle']()

export const DASHBOARD_DESIGN_FONTS_HINT = (): string => m['dashboard.design.fontsHint']()

export const DASHBOARD_DESIGN_FONTS_EMPTY = (): string => m['dashboard.design.fontsEmpty']()

export const DASHBOARD_DESIGN_FONTS_EMPTY_HINT = (): string =>
  m['dashboard.design.fontsEmptyHint']()

export const DASHBOARD_DESIGN_FONT_NAME_LABEL = (): string => m['dashboard.design.fontNameLabel']()

export const DASHBOARD_DESIGN_FONT_NAME_PLACEHOLDER = (): string =>
  m['dashboard.design.fontNamePlaceholder']()

export const DASHBOARD_DESIGN_FONT_URL_LABEL = (): string => m['dashboard.design.fontUrlLabel']()

export const DASHBOARD_DESIGN_FONT_URL_PLACEHOLDER: string = 'https://cdn.example.com/inter.woff2'

export const DASHBOARD_DESIGN_FONT_FALLBACK_LABEL = (): string =>
  m['dashboard.design.fontFallbackLabel']()

export const DASHBOARD_DESIGN_FONT_WEIGHT_LABEL = (): string =>
  m['dashboard.design.fontWeightLabel']()

export const DASHBOARD_DESIGN_FONT_STYLE_LABEL = (): string =>
  m['dashboard.design.fontStyleLabel']()

export const DASHBOARD_DESIGN_FONT_ADD = (): string => m['dashboard.design.fontAdd']()

export const DASHBOARD_DESIGN_FONT_FULL = (): string => m['dashboard.design.fontFull']()

export const DASHBOARD_DESIGN_FONT_NAME_PROBLEM = (): string =>
  m['dashboard.design.fontNameProblem']()

export const DASHBOARD_DESIGN_FONT_URL_PROBLEM = (): string =>
  m['dashboard.design.fontUrlProblem']()

export const DASHBOARD_DESIGN_FONT_TWICE = (): string => m['dashboard.design.fontTwice']()

export const DASHBOARD_DESIGN_FONT_GROUP = (): string => m['dashboard.design.fontGroup']()

export const DASHBOARD_DESIGN_FONTS_HOSTED_LABEL = (): string =>
  m['dashboard.design.fontsHostedLabel']()

export const DASHBOARD_DESIGN_FONTS_HOSTED_PLACEHOLDER = (): string =>
  m['dashboard.design.fontsHostedPlaceholder']()

export const DASHBOARD_DESIGN_FONT_UPLOAD = (): string => m['dashboard.design.fontUpload']()

export const DASHBOARD_DESIGN_FONT_UPLOAD_INPUT = (): string =>
  m['dashboard.design.fontUploadInput']()

export const DASHBOARD_DESIGN_FONT_UPLOADED_TITLE = (): string =>
  m['dashboard.design.fontUploadedTitle']()

export const DASHBOARD_DESIGN_FONT_UPLOADED_DESCRIPTION = (): string =>
  m['dashboard.design.fontUploadedDescription']()

export const DASHBOARD_DESIGN_FONT_UPLOAD_FAILED = (): string =>
  m['dashboard.design.fontUploadFailed']()

export const designFontTooLarge = (max: number): string =>
  m['dashboard.design.fontTooLarge']({ max })

export const DASHBOARD_DESIGN_FONT_HOSTED = (): string => m['dashboard.design.fontHosted']()

export const DASHBOARD_DESIGN_FONT_UPLOADED = (): string => m['dashboard.design.fontUploaded']()

export const DASHBOARD_DESIGN_FONT_COPYING = (): string => m['dashboard.design.fontCopying']()

export const DASHBOARD_DESIGN_FONT_COPIED = (): string => m['dashboard.design.fontCopied']()

export const DASHBOARD_DESIGN_FONT_COPIED_LOCAL = (): string =>
  m['dashboard.design.fontCopiedLocal']()

export const DASHBOARD_DESIGN_FONT_ACCEPT: string = '.woff2,.woff,.ttf,.otf,font/woff2,font/woff,font/ttf,font/otf'

export const DASHBOARD_DESIGN_FONT_FILE_EXTENSION: RegExp = /\.[a-z0-9]+$/i

export const DASHBOARD_DESIGN_FONT_FILE_UNSAFE: RegExp = /[^A-Za-z0-9 -]+/g

export const DASHBOARD_DESIGN_FONT_REGULAR: string = '400'

export const DASHBOARD_DESIGN_FONT_FALLBACK: string = 'Arial, Helvetica, sans-serif'

export const DASHBOARD_DESIGN_FONT_EXTENSIONS: Record<string, DashboardDesignFontFormat> = {
  woff2: DASHBOARD_DESIGN_FONT_FORMATS.WOFF2,
  woff: DASHBOARD_DESIGN_FONT_FORMATS.WOFF,
  ttf: DASHBOARD_DESIGN_FONT_FORMATS.TRUETYPE,
  otf: DASHBOARD_DESIGN_FONT_FORMATS.OPENTYPE,
}

export const DASHBOARD_DESIGN_FONT_STYLE_OPTIONS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_DESIGN_FONT_STYLES.NORMAL,
    label: m['dashboard.design.fontStyleOptions.normal.label'](),
    description: '',
  },
  {
    value: DASHBOARD_DESIGN_FONT_STYLES.ITALIC,
    label: m['dashboard.design.fontStyleOptions.italic.label'](),
    description: '',
  },
]

export const DASHBOARD_DESIGN_FONT_DRAFT: DashboardDesignFontDraft = {
  family: '',
  url: '',
  fallback: DASHBOARD_DESIGN_FONT_FALLBACK,
  weight: DASHBOARD_DESIGN_FONT_REGULAR,
  style: DASHBOARD_DESIGN_FONT_STYLES.NORMAL,
}

export const designFontRemove = (family: string): string =>
  m['dashboard.design.designFontRemove']({ family })

export const designFontLinked = (fallback: string): string =>
  m['dashboard.design.designFontLinked']({ fallback })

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

export const DASHBOARD_DESIGN_NEW_TEXT = (): string => m['dashboard.design.newText']()

export const DASHBOARD_DESIGN_NEW_HEADING = (): string => m['dashboard.design.newHeading']()

export const DASHBOARD_DESIGN_NEW_BUTTON = (): string => m['dashboard.design.newButton']()

export const DASHBOARD_DESIGN_NEW_LINK = (): string => m['dashboard.design.newLink']()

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

export const DASHBOARD_DESIGN_NEW_TEXTS = (): Partial<Record<DashboardDesignKind, string>> => ({
  [DASHBOARD_DESIGN_KINDS.HEADING]: DASHBOARD_DESIGN_NEW_HEADING(),
  [DASHBOARD_DESIGN_KINDS.BUTTON]: DASHBOARD_DESIGN_NEW_BUTTON(),
  [DASHBOARD_DESIGN_KINDS.LINK]: DASHBOARD_DESIGN_NEW_LINK(),
  [DASHBOARD_DESIGN_KINDS.HTML]: DASHBOARD_DESIGN_NEW_HTML,
})

export const DASHBOARD_DESIGN_LINK_KINDS: DashboardDesignKind[] = [
  DASHBOARD_DESIGN_KINDS.BUTTON,
  DASHBOARD_DESIGN_KINDS.LINK,
]
