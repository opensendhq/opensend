import type {
  DashboardDesignAttribute,
  DashboardDesignConvertCopy,
  DashboardDesignTabs,
} from '@/types/interfaces/dashboard-design'
import type { DashboardDesignTab } from '@/types/types/dashboard-design'
import { Eye, GearSix, ListDashes, PaintBrush } from '@phosphor-icons/react'
import { DASHBOARD_FIRST_NAME_SLOT } from '@repo/api/constants/dashboard-broadcasts'
import type { DashboardDesignStyle } from '@repo/api/types/types/dashboard-design'
import { m } from '@repo/messages/paraglide/messages'
import type { PageTabItem } from '@repo/ui/types/types/ui'

export const DASHBOARD_DESIGN_TABS: DashboardDesignTabs = {
  DESIGN: 'design',
  PREVIEW: 'preview',
  SETTINGS: 'settings',
}

export const DASHBOARD_DESIGN_TAB_ITEMS = (): PageTabItem<DashboardDesignTab>[] => [
  {
    value: DASHBOARD_DESIGN_TABS.DESIGN,
    label: m['dashboard.designStudio.designTabItems.design.label'](),
    icon: PaintBrush,
  },
  {
    value: DASHBOARD_DESIGN_TABS.PREVIEW,
    label: m['dashboard.designStudio.designTabItems.preview.label'](),
    icon: Eye,
  },
  {
    value: DASHBOARD_DESIGN_TABS.SETTINGS,
    label: m['dashboard.designStudio.designTabItems.settings.label'](),
    icon: GearSix,
  },
]

export const DASHBOARD_DESIGN_TABS_LABEL = (): string =>
  m['dashboard.designStudio.designTabsLabel']()

export const DASHBOARD_BROADCAST_DESIGN_TAB_ITEMS = (): PageTabItem<DashboardDesignTab>[] => [
  {
    value: DASHBOARD_DESIGN_TABS.DESIGN,
    label: m['dashboard.designStudio.broadcastDesignTabItems.design.label'](),
    icon: PaintBrush,
  },
  {
    value: DASHBOARD_DESIGN_TABS.PREVIEW,
    label: m['dashboard.designStudio.broadcastDesignTabItems.preview.label'](),
    icon: Eye,
  },
  {
    value: DASHBOARD_DESIGN_TABS.SETTINGS,
    label: m['dashboard.designStudio.broadcastDesignTabItems.settings.label'](),
    icon: ListDashes,
  },
]

export const DASHBOARD_BROADCAST_DESIGN_TABS_LABEL = (): string =>
  m['dashboard.designStudio.broadcastDesignTabsLabel']()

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

export const DASHBOARD_DESIGN_NARROW = (): string => m['dashboard.designStudio.designNarrow']()

export const DASHBOARD_DESIGN_RENDER_FAILED = (): string =>
  m['dashboard.designStudio.designRenderFailed']()

export const DASHBOARD_DESIGN_SETTINGS_CLASS: string =
  'bg-card mx-auto w-full max-w-2xl overflow-hidden rounded-xl border [&>div:last-of-type]:border-b-0'

export const DASHBOARD_DESIGN_SETTINGS_BODY_CLASS: string = 'mx-auto w-full max-w-[1320px] px-5 py-6 md:px-8'

export const DASHBOARD_DESIGN_PREVIEW_CLASS: string = 'mt-0 flex min-h-0 flex-1 flex-col'

export const DASHBOARD_DESIGN_TO_HTML = (): string => m['dashboard.designStudio.designToHtml']()

export const DASHBOARD_DESIGN_TO_HTML_ACTION = (): string =>
  m['dashboard.designStudio.designToHtmlAction']()

export const DASHBOARD_DESIGN_TO_HTML_DONE_DETAIL = (): string =>
  m['dashboard.designStudio.designToHtmlDoneDetail']()

export const DASHBOARD_DESIGN_TO_BLOCKS = (): string => m['dashboard.designStudio.designToBlocks']()

export const DASHBOARD_DESIGN_TO_BLOCKS_ACTION = (): string =>
  m['dashboard.designStudio.designToBlocksAction']()

export const DASHBOARD_DESIGN_CSS_IMPORTS: RegExp = /@import\b[^;]*;?/gi

export const DASHBOARD_DESIGN_TO_BLOCKS_DONE_TITLE = (): string =>
  m['dashboard.designStudio.designToBlocksDoneTitle']()

export const DASHBOARD_DESIGN_TO_BLOCKS_DONE_DETAIL = (): string =>
  m['dashboard.designStudio.designToBlocksDoneDetail']()

export const DASHBOARD_TEMPLATE_CONVERT_COPY: DashboardDesignConvertCopy = {
  toHtmlDescription: () => m['dashboard.designStudio.templateConvertCopy.toHtmlDescription'](),
  toHtmlDoneTitle: () => m['dashboard.designStudio.templateConvertCopy.toHtmlDoneTitle'](),
  toBlocksDescription: () => m['dashboard.designStudio.templateConvertCopy.toBlocksDescription'](),
  failedTitle: () => m['dashboard.designStudio.templateConvertCopy.failedTitle'](),
}

export const DASHBOARD_BROADCAST_CONVERT_COPY: DashboardDesignConvertCopy = {
  toHtmlDescription: () => m['dashboard.designStudio.broadcastConvertCopy.toHtmlDescription'](),
  toHtmlDoneTitle: () => m['dashboard.designStudio.broadcastConvertCopy.toHtmlDoneTitle'](),
  toBlocksDescription: () => m['dashboard.designStudio.broadcastConvertCopy.toBlocksDescription'](),
  failedTitle: () => m['dashboard.designStudio.broadcastConvertCopy.failedTitle'](),
}

export const DASHBOARD_DESIGN_NO_BLOCKS = (): string => m['dashboard.designStudio.designNoBlocks']()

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

export const DASHBOARD_DESIGN_STARTER_HEADING = (): string =>
  m['dashboard.designStudio.designStarterHeading']()

export const DASHBOARD_BROADCAST_STARTER_HEADING = (): string =>
  m['dashboard.designStudio.broadcastStarterHeading']({ firstNameSlot: DASHBOARD_FIRST_NAME_SLOT })

export const DASHBOARD_DESIGN_STARTER_HEADING_STYLE: DashboardDesignStyle = {
  fontSize: '24px',
  lineHeight: '1.3',
  margin: '0 0 12px',
}

export const DASHBOARD_DESIGN_STARTER_TEXT = (): string =>
  m['dashboard.designStudio.designStarterText']()

export const DASHBOARD_DESIGN_STARTER_TEXT_STYLE: DashboardDesignStyle = {
  margin: '0 0 24px',
}

export const DASHBOARD_DESIGN_STARTER_BUTTON = (): string =>
  m['dashboard.designStudio.designStarterButton']()

export const DASHBOARD_DESIGN_BODY_WRAPPER: DashboardDesignAttribute[] = [
  { name: 'border', value: '0' },
  { name: 'width', value: '100%' },
  { name: 'cellpadding', value: '0' },
  { name: 'cellspacing', value: '0' },
  { name: 'role', value: 'presentation' },
  { name: 'align', value: 'center' },
]

export const DASHBOARD_DESIGN_BODY_WRAPPER_PATH: string[] = ['TBODY', 'TR', 'TD']

export const DASHBOARD_DESIGN_BODY_WRAPPER_STYLE: string = 'background-color'

export const DASHBOARD_DESIGN_STYLE_ATTRIBUTE: string = 'style'

export const DASHBOARD_DESIGN_TABLE_TAG: string = 'TABLE'
