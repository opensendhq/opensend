import type {
  DashboardDesignConvertCopy,
  DashboardDesignTabs,
} from '@/types/interfaces/dashboard-design'
import type { DashboardDesignTab } from '@/types/types/dashboard-design'
import { Eye, GearSix, ListDashes, PaintBrush } from '@phosphor-icons/react'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import { DASHBOARD_FIRST_NAME_SLOT } from '@repo/api/constants/dashboard-broadcasts'
import type { DashboardDesignStyle } from '@repo/api/types/types/dashboard-design'
import type { SegmentedTabItem } from '@repo/ui/types/types/ui'

export const DASHBOARD_DESIGN_TABS: DashboardDesignTabs = {
  DESIGN: 'design',
  PREVIEW: 'preview',
  SETTINGS: 'settings',
}

export const DASHBOARD_DESIGN_TAB_ITEMS: SegmentedTabItem<DashboardDesignTab>[] = [
  { value: DASHBOARD_DESIGN_TABS.DESIGN, label: 'Design', icon: PaintBrush },
  { value: DASHBOARD_DESIGN_TABS.PREVIEW, label: 'Preview', icon: Eye },
  { value: DASHBOARD_DESIGN_TABS.SETTINGS, label: 'Settings', icon: GearSix },
]

export const DASHBOARD_DESIGN_TABS_LABEL: string = 'Parts of the template'

export const DASHBOARD_BROADCAST_DESIGN_TAB_ITEMS: SegmentedTabItem<DashboardDesignTab>[] = [
  { value: DASHBOARD_DESIGN_TABS.DESIGN, label: 'Design', icon: PaintBrush },
  { value: DASHBOARD_DESIGN_TABS.PREVIEW, label: 'Preview', icon: Eye },
  { value: DASHBOARD_DESIGN_TABS.SETTINGS, label: 'Details', icon: ListDashes },
]

export const DASHBOARD_BROADCAST_DESIGN_TABS_LABEL: string = 'Parts of the broadcast'

export const DASHBOARD_DESIGN_PHONE_WIDTH: number = 390

export const DASHBOARD_DESIGN_FLOW_CLASS: string = '@container flex h-full min-h-0 flex-col'

export const DASHBOARD_DESIGN_LAYOUT_CLASS: string =
  'grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)] @3xl:grid-cols-[12rem_minmax(0,1fr)_16rem] @5xl:grid-cols-[14rem_minmax(0,1fr)_18rem]'

export const DASHBOARD_DESIGN_RAIL_CLASS: string =
  'bg-card hidden min-h-0 min-w-0 flex-col border-r @3xl:flex'

export const DASHBOARD_DESIGN_INSPECTOR_CLASS: string =
  'bg-card hidden min-h-0 min-w-0 flex-col border-l @3xl:flex'

export const DASHBOARD_DESIGN_STAGE_CLASS: string = 'flex min-h-0 min-w-0 flex-col'

export const DASHBOARD_DESIGN_SUBJECT_CLASS: string = 'bg-card shrink-0'

export const DASHBOARD_DESIGN_STAGE_CANVAS_CLASS: string = 'min-h-0 flex-1'

export const DASHBOARD_DESIGN_NOTE_CLASS: string =
  'text-muted-foreground bg-card shrink-0 border-t px-3 py-2 text-caption'

export const DASHBOARD_DESIGN_NARROW_CLASS: string =
  'text-muted-foreground bg-card shrink-0 border-b px-3 py-2 text-caption @3xl:hidden'

export const DASHBOARD_DESIGN_NARROW: string =
  'Widen the window to add blocks and change how they look.'

export const DASHBOARD_DESIGN_RENDER_FAILED: string =
  'The email could not be drawn just now. Your changes are kept.'

export const DASHBOARD_DESIGN_SETTINGS_CLASS: string =
  'bg-card mx-auto w-full max-w-2xl overflow-hidden rounded-xl border [&>div:last-of-type]:border-b-0'

export const DASHBOARD_DESIGN_SETTINGS_BODY_CLASS: string = 'mx-auto w-full max-w-[1320px] px-5 py-6 md:px-8'

export const DASHBOARD_DESIGN_PREVIEW_CLASS: string = 'mt-0 flex min-h-0 flex-1 flex-col'

export const DASHBOARD_DESIGN_TO_HTML: string = 'Turn into HTML'

export const DASHBOARD_DESIGN_TO_HTML_ACTION: string = 'Turn into HTML'

export const DASHBOARD_DESIGN_TO_HTML_DONE_DETAIL: string =
  'The HTML the blocks made is in the editor.'

export const DASHBOARD_DESIGN_TO_BLOCKS: string = 'Design with blocks'

export const DASHBOARD_DESIGN_TO_BLOCKS_ACTION: string = 'Design with blocks'

export const DASHBOARD_DESIGN_CSS_IMPORTS: RegExp = /@import\b[^;]*;?/gi

export const DASHBOARD_DESIGN_TO_BLOCKS_DONE_TITLE: string = 'Now built from blocks'

export const DASHBOARD_DESIGN_TO_BLOCKS_DONE_DETAIL: string =
  'Add blocks from the left, or drag them into the email.'

export const DASHBOARD_TEMPLATE_CONVERT_COPY: DashboardDesignConvertCopy = {
  toHtmlDescription:
    'The blocks become plain HTML you edit by hand. The email looks the same, but the block editor is gone for this template.',
  toHtmlDoneTitle: 'Now an HTML template',
  toBlocksDescription:
    'Your HTML moves into one custom code block on a canvas, and its styles become the custom CSS of the email. Add blocks around it, or replace it piece by piece. Published emails keep the version they use until you publish again.',
  failedTitle: 'Template not changed',
}

export const DASHBOARD_BROADCAST_CONVERT_COPY: DashboardDesignConvertCopy = {
  toHtmlDescription:
    'The blocks become plain HTML you edit by hand. The email looks the same, but the block editor is gone for this broadcast.',
  toHtmlDoneTitle: 'Now an HTML broadcast',
  toBlocksDescription:
    'Your HTML moves into one custom code block on a canvas, and its styles become the custom CSS of the email. Add blocks around it, or replace it piece by piece. The plain text is made from the blocks from now on.',
  failedTitle: 'Broadcast not changed',
}

export const DASHBOARD_DESIGN_NO_BLOCKS: string = 'Add a block first.'

export const DASHBOARD_DESIGN_START_FIELD: string = 'start'

export const DASHBOARD_DESIGN_START_BLOCKS: string = 'blocks'

export const DASHBOARD_DESIGN_START_HTML: string = 'html'

export const DASHBOARD_DESIGN_START_LABEL: string = 'Build it with'

export const DASHBOARD_DESIGN_START_OPTIONS: DesignSystemOption[] = [
  {
    value: DASHBOARD_DESIGN_START_BLOCKS,
    label: 'Blocks you arrange',
    description: 'Sections, text, buttons and images on a canvas.',
  },
  {
    value: DASHBOARD_DESIGN_START_HTML,
    label: 'HTML you write',
    description: 'Your own markup, beside a live preview.',
  },
]

export const DASHBOARD_DESIGN_STARTER_PAGE: DashboardDesignStyle = {
  backgroundColor: '#f4f4f5',
  maxWidth: '600px',
  fontFamily: 'Helvetica, Arial, sans-serif',
  fontSize: '16px',
  lineHeight: '1.6',
  color: '#18181b',
  padding: '32px 16px',
}

export const DASHBOARD_DESIGN_STARTER_PAGE_DARK: DashboardDesignStyle = {
  backgroundColor: '#0b0b0c',
  color: '#f4f4f5',
}

export const DASHBOARD_DESIGN_STARTER_SECTION: DashboardDesignStyle = {
  backgroundColor: '#ffffff',
  padding: '32px',
  borderRadius: '12px',
}

export const DASHBOARD_DESIGN_STARTER_SECTION_DARK: DashboardDesignStyle = {
  backgroundColor: '#18181b',
}

export const DASHBOARD_DESIGN_STARTER_BUTTON_DARK: DashboardDesignStyle = {
  backgroundColor: '#fafafa',
  color: '#18181b',
}

export const DASHBOARD_DESIGN_STARTER_HEADING: string = 'Hello {{NAME}}'

export const DASHBOARD_BROADCAST_STARTER_HEADING: string = `Hello ${DASHBOARD_FIRST_NAME_SLOT}`

export const DASHBOARD_DESIGN_STARTER_HEADING_STYLE: DashboardDesignStyle = {
  fontSize: '24px',
  lineHeight: '1.3',
  margin: '0 0 12px',
}

export const DASHBOARD_DESIGN_STARTER_TEXT: string =
  'Write your message here. Click a block to change it, or drag a new one in from the left.'

export const DASHBOARD_DESIGN_STARTER_TEXT_STYLE: DashboardDesignStyle = {
  margin: '0 0 24px',
}

export const DASHBOARD_DESIGN_STARTER_BUTTON: string = 'Open it'
