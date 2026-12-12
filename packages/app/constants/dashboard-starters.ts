import type {
  DashboardStarterBlanks,
  DashboardStarterCache,
  DashboardStarterEntry,
  DashboardStarterStep,
} from '@/types/interfaces/dashboard-starters'
import { Code, SquaresFour } from '@phosphor-icons/react'
import {
  DASHBOARD_STARTER_CATEGORIES,
  DASHBOARD_STARTER_STYLES,
} from '@repo/api/constants/dashboard-starter-kit'
import type {
  DashboardStarterCategory,
  DashboardStarterStyle,
} from '@repo/api/types/types/dashboard-starters'
import type { DashboardStarterBlank } from '@/types/types/dashboard-starters'
import { m } from '@repo/messages/paraglide/messages'
import type { CommandMenuHint } from '@repo/ui/types/interfaces/shell'
import type { VirtualGridColumns } from '@repo/ui/types/interfaces/ui'

export const DASHBOARD_STARTER_BLANKS: DashboardStarterBlanks = {
  BLANK_BLOCKS: 'blank:blocks',
  BLANK_HTML: 'blank:html',
}

export const DASHBOARD_STARTER_BLANK_ENTRIES = (): DashboardStarterEntry[] => [
  {
    id: DASHBOARD_STARTER_BLANKS.BLANK_BLOCKS,
    name: m['dashboard.starters.starterBlankEntries.blankBlocks.name'](),
    description: m['dashboard.starters.starterBlankEntries.blankBlocks.description'](),
    icon: SquaresFour,
    starter: null,
  },
  {
    id: DASHBOARD_STARTER_BLANKS.BLANK_HTML,
    name: m['dashboard.starters.starterBlankEntries.blankHtml.name'](),
    description: m['dashboard.starters.starterBlankEntries.blankHtml.description'](),
    icon: Code,
    starter: null,
  },
]

export const DASHBOARD_STARTER_LOADING_ENTRIES: DashboardStarterEntry[] = [
  { id: 'loading:1', name: '', description: '', icon: null, starter: null },
  { id: 'loading:2', name: '', description: '', icon: null, starter: null },
  { id: 'loading:3', name: '', description: '', icon: null, starter: null },
  { id: 'loading:4', name: '', description: '', icon: null, starter: null },
]

export const DASHBOARD_STARTER_CATEGORY_LABELS: Record<DashboardStarterCategory, () => string> = {
  [DASHBOARD_STARTER_CATEGORIES.ACCOUNT]: () =>
    m['dashboard.starters.starterCategoryLabels.account'](),
  [DASHBOARD_STARTER_CATEGORIES.COMMERCE]: () =>
    m['dashboard.starters.starterCategoryLabels.commerce'](),
  [DASHBOARD_STARTER_CATEGORIES.NOTIFY]: () =>
    m['dashboard.starters.starterCategoryLabels.notify'](),
  [DASHBOARD_STARTER_CATEGORIES.MARKETING]: () =>
    m['dashboard.starters.starterCategoryLabels.marketing'](),
  [DASHBOARD_STARTER_CATEGORIES.EVENTS]: () =>
    m['dashboard.starters.starterCategoryLabels.events'](),
  [DASHBOARD_STARTER_CATEGORIES.HOSPITALITY]: () =>
    m['dashboard.starters.starterCategoryLabels.hospitality'](),
  [DASHBOARD_STARTER_CATEGORIES.HEALTH]: () =>
    m['dashboard.starters.starterCategoryLabels.health'](),
  [DASHBOARD_STARTER_CATEGORIES.EDUCATION]: () =>
    m['dashboard.starters.starterCategoryLabels.education'](),
  [DASHBOARD_STARTER_CATEGORIES.REAL_ESTATE]: () =>
    m['dashboard.starters.starterCategoryLabels.realEstate'](),
  [DASHBOARD_STARTER_CATEGORIES.NONPROFIT]: () =>
    m['dashboard.starters.starterCategoryLabels.nonprofit'](),
  [DASHBOARD_STARTER_CATEGORIES.TRAVEL]: () =>
    m['dashboard.starters.starterCategoryLabels.travel'](),
  [DASHBOARD_STARTER_CATEGORIES.RECRUITING]: () =>
    m['dashboard.starters.starterCategoryLabels.recruiting'](),
  [DASHBOARD_STARTER_CATEGORIES.COMMUNITY]: () =>
    m['dashboard.starters.starterCategoryLabels.community'](),
}

export const DASHBOARD_STARTER_STYLE_LABELS: Record<DashboardStarterStyle, () => string> = {
  [DASHBOARD_STARTER_STYLES.MINIMAL]: () => m['dashboard.starters.starterStyleLabels.minimal'](),
  [DASHBOARD_STARTER_STYLES.MODERN]: () => m['dashboard.starters.starterStyleLabels.modern'](),
  [DASHBOARD_STARTER_STYLES.BOLD]: () => m['dashboard.starters.starterStyleLabels.bold'](),
  [DASHBOARD_STARTER_STYLES.CLASSIC]: () => m['dashboard.starters.starterStyleLabels.classic'](),
  [DASHBOARD_STARTER_STYLES.DARK]: () => m['dashboard.starters.starterStyleLabels.dark'](),
  [DASHBOARD_STARTER_STYLES.SOFT]: () => m['dashboard.starters.starterStyleLabels.soft'](),
}

export const DASHBOARD_STARTER_ALL_CATEGORIES = (): string =>
  m['dashboard.starters.starterAllCategories']()

export const DASHBOARD_STARTER_CATEGORY_LABEL = (): string =>
  m['dashboard.starters.starterCategoryLabel']()

export const DASHBOARD_STARTER_NAME_LABEL = (): string => m['dashboard.starters.starterNameLabel']()

export const DASHBOARD_STARTER_SEARCH_LABEL = (): string =>
  m['dashboard.starters.starterSearchLabel']()

export const DASHBOARD_STARTER_SEARCH_PLACEHOLDER = (): string =>
  m['dashboard.starters.starterSearchPlaceholder']()

export const DASHBOARD_STARTER_LIST_LABEL = (): string => m['dashboard.starters.starterListLabel']()

export const DASHBOARD_STARTER_STYLE_LABEL = (): string =>
  m['dashboard.starters.starterStyleLabel']()

export const starterLookTitle = (name: string, look: string): string =>
  m['dashboard.starters.starterLookTitle']({ name, look })

export const DASHBOARD_STARTER_CANCEL = (): string => m['common.actions.cancel']()

export const DASHBOARD_STARTER_NO_MATCH_TITLE = (): string =>
  m['dashboard.starters.starterNoMatchTitle']()

export const DASHBOARD_STARTER_NO_MATCH_DETAIL = (): string =>
  m['dashboard.starters.starterNoMatchDetail']()

export const DASHBOARD_STARTER_FAILED_TITLE = (): string =>
  m['dashboard.starters.starterFailedTitle']()

export const DASHBOARD_STARTER_FAILED_DETAIL = (): string =>
  m['dashboard.starters.starterFailedDetail']()

export const DASHBOARD_STARTER_NO_PREVIEW = (): string => m['dashboard.starters.starterNoPreview']()

export const DASHBOARD_STARTER_NO_PREVIEW_CLASS: string = 'mb-8 self-center'

export const DASHBOARD_TEMPLATE_GALLERY_TITLE = (): string =>
  m['dashboard.starters.templateGalleryTitle']()

export const DASHBOARD_TEMPLATE_GALLERY_DESCRIPTION = (): string =>
  m['dashboard.starters.templateGalleryDescription']()

export const DASHBOARD_TEMPLATE_GALLERY_SUBMIT = (): string =>
  m['dashboard.starters.templateGallerySubmit']()

export const DASHBOARD_TEMPLATE_GALLERY_NAME = (): string =>
  m['dashboard.starters.templateGalleryName']()

export const DASHBOARD_BROADCAST_GALLERY_NAME = (): string =>
  m['dashboard.starters.broadcastGalleryName']()

export const DASHBOARD_TEMPLATE_START_TITLE = (): string =>
  m['dashboard.starters.templateStartTitle']()

export const DASHBOARD_TEMPLATE_START_DESCRIPTION = (): string =>
  m['dashboard.starters.templateStartDescription']()

export const DASHBOARD_TEMPLATE_START_LABEL = (): string =>
  m['dashboard.starters.templateStartLabel']()

export const DASHBOARD_TEMPLATE_START_SUBMITS: Record<DashboardStarterBlank, () => string> = {
  [DASHBOARD_STARTER_BLANKS.BLANK_BLOCKS]: () =>
    m['dashboard.starters.templateStartSubmits.blankBlocks'](),
  [DASHBOARD_STARTER_BLANKS.BLANK_HTML]: () =>
    m['dashboard.starters.templateStartSubmits.blankHtml'](),
}

export const DASHBOARD_TEMPLATE_START_SUBMIT = (): string =>
  m['dashboard.starters.templateStartSubmit']()

export const DASHBOARD_TEMPLATE_START_FAILED_TITLE = (): string =>
  m['dashboard.starters.templateStartFailedTitle']()

export const DASHBOARD_TEMPLATE_START_FAILED_DETAIL = (): string =>
  m['dashboard.starters.templateStartFailedDetail']()

export const DASHBOARD_TEMPLATE_START_CLASS: string = 'bg-card flex h-full min-h-0 flex-col'

export const DASHBOARD_TEMPLATE_START_BODY_CLASS: string =
  'mx-auto flex min-h-0 w-full max-w-[60rem] flex-1 flex-col gap-4 px-5 pt-6 md:px-8'

export const DASHBOARD_TEMPLATE_START_FOOT_CLASS: string = 'shrink-0 border-t'

export const DASHBOARD_TEMPLATE_START_FOOT_ROW_CLASS: string =
  'mx-auto flex w-full max-w-[60rem] flex-wrap items-center justify-end gap-2 px-5 py-3 md:px-8'

export const DASHBOARD_TEMPLATE_HTML_START: string =
  '<p>Hello {{NAME}},</p>\n<p>Write your message here.</p>\n'

export const starterPreviewTitle = (name: string): string =>
  m['dashboard.starters.starterPreviewTitle']({ name })

export const DASHBOARD_STARTER_HINTS = (): CommandMenuHint[] => [
  {
    id: 'move',
    keys: ['left', 'up', 'down', 'right'],
    label: m['dashboard.starters.starterHints.move.label'](),
  },
]

export const DASHBOARD_STARTER_STEPS: Record<string, DashboardStarterStep> = {
  ArrowRight: { cards: 1, rows: 0 },
  ArrowLeft: { cards: -1, rows: 0 },
  ArrowDown: { cards: 0, rows: 1 },
  ArrowUp: { cards: 0, rows: -1 },
}

export const DASHBOARD_STARTER_ENTER_KEY: string = 'Enter'

export const DASHBOARD_STARTER_DOWN_KEY: string = 'ArrowDown'

export const DASHBOARD_STARTER_HOME_KEY: string = 'Home'

export const DASHBOARD_STARTER_END_KEY: string = 'End'

export const DASHBOARD_STARTER_OPTION_SELECTOR: string = '[role="option"]'

export const DASHBOARD_STARTER_ID_UNSAFE: RegExp = /[^a-z0-9-]/g

export const DASHBOARD_STARTER_SEEK_FRAMES: number = 12

export const DASHBOARD_STARTER_GRID_COLUMNS: VirtualGridColumns[] = [
  { minRem: 0, count: 1 },
  { minRem: 28, count: 2 },
  { minRem: 44, count: 3 },
]

export const DASHBOARD_STARTER_ROW_HEIGHT: number = 264

export const DASHBOARD_STARTER_CACHE: DashboardStarterCache = {
  staleTime: Number.POSITIVE_INFINITY,
  gcTime: Number.POSITIVE_INFINITY,
}

export const DASHBOARD_STARTER_DIALOG_CLASS: string =
  'h-[min(48rem,calc(100dvh-4rem))] max-h-[min(48rem,calc(100dvh-4rem))] max-w-[60rem]'

export const DASHBOARD_STARTER_BODY_CLASS: string = 'flex min-h-0 flex-1 flex-col gap-4'

export const DASHBOARD_STARTER_FIELDS_CLASS: string = 'grid gap-4 sm:auto-cols-fr sm:grid-flow-col'

export const DASHBOARD_STARTER_TOOLBAR_CLASS: string = 'flex flex-wrap items-center gap-2'

export const DASHBOARD_STARTER_SEARCH_CLASS: string = 'min-w-[220px] flex-1'

export const DASHBOARD_STARTER_AREA_CLASS: string = '-mx-1 min-h-[15rem] flex-1'

export const DASHBOARD_STARTER_LIST_CLASS: string = 'group/cards rounded-xl px-1 pt-1 outline-none'

export const DASHBOARD_STARTER_ROW_CLASS: string = 'grid gap-x-4 pb-5'

export const DASHBOARD_STARTER_OPTION_CLASS: string =
  'outline-ring min-w-0 cursor-pointer scroll-my-8 rounded-xl outline-offset-4 group-focus-visible/cards:aria-selected:outline-2'

export const DASHBOARD_STARTER_LOADING_CLASS: string = 'min-w-0 motion-safe:animate-pulse'

export const DASHBOARD_STARTER_PULSE_CLASS: string = 'motion-safe:animate-pulse'

export const DASHBOARD_STARTER_SHORT_BAR_CLASS: string = 'bg-muted my-0.5 block h-4 w-2/5 rounded-md'

export const DASHBOARD_STARTER_BAR_CLASS: string = 'bg-muted my-0.5 block h-3 w-4/5 rounded-md'

export const DASHBOARD_STARTER_ICON_CLASS: string =
  'bg-card text-muted-foreground mb-8 flex size-11 items-center justify-center self-center rounded-xl border'

export const DASHBOARD_STARTER_FOOT_CLASS: string = 'mr-auto flex min-w-0 flex-wrap items-center gap-4'

export const DASHBOARD_STARTER_HINTS_CLASS: string = 'max-md:hidden'

export const DASHBOARD_STARTER_STYLE_CLASS: string = 'flex min-w-0 items-center gap-2.5'

export const DASHBOARD_STARTER_LOOKS_CLASS: string = 'flex min-w-0 items-center gap-1.5'

export const DASHBOARD_STARTER_LOOK_CLASS: string =
  'outline-ring relative block h-9 w-14 shrink-0 cursor-pointer overflow-hidden rounded-md border outline-offset-2 transition-hover hover:border-gray-a8 focus-visible:outline-2 disabled:cursor-default disabled:opacity-60 aria-pressed:border-foreground aria-pressed:outline-2 aria-pressed:outline-foreground'

export const DASHBOARD_STARTER_LOOK_SHEET_CLASS: string = 'h-full rounded-none shadow-none'

export const DASHBOARD_STARTER_LOOK_WAITING_CLASS: string =
  'bg-muted block size-full motion-safe:animate-pulse'
