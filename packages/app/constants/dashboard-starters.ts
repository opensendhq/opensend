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
import type { CommandMenuHint } from '@repo/ui/types/interfaces/shell'
import type { VirtualGridColumns } from '@repo/ui/types/interfaces/ui'

export const DASHBOARD_STARTER_BLANKS: DashboardStarterBlanks = {
  BLANK_BLOCKS: 'blank:blocks',
  BLANK_HTML: 'blank:html',
}

export const DASHBOARD_STARTER_BLANK_ENTRIES: DashboardStarterEntry[] = [
  {
    id: DASHBOARD_STARTER_BLANKS.BLANK_BLOCKS,
    name: 'Blank, from blocks',
    description: 'Sections, text, buttons and images on a canvas.',
    icon: SquaresFour,
    starter: null,
  },
  {
    id: DASHBOARD_STARTER_BLANKS.BLANK_HTML,
    name: 'Blank, HTML',
    description: 'Your own markup, beside a live preview.',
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

export const DASHBOARD_STARTER_CATEGORY_LABELS: Record<DashboardStarterCategory, string> = {
  [DASHBOARD_STARTER_CATEGORIES.ACCOUNT]: 'Accounts and access',
  [DASHBOARD_STARTER_CATEGORIES.COMMERCE]: 'Orders and billing',
  [DASHBOARD_STARTER_CATEGORIES.NOTIFY]: 'Notifications',
  [DASHBOARD_STARTER_CATEGORIES.MARKETING]: 'Announcements',
  [DASHBOARD_STARTER_CATEGORIES.EVENTS]: 'Events',
  [DASHBOARD_STARTER_CATEGORIES.HOSPITALITY]: 'Hospitality',
  [DASHBOARD_STARTER_CATEGORIES.HEALTH]: 'Health and care',
  [DASHBOARD_STARTER_CATEGORIES.EDUCATION]: 'Education',
  [DASHBOARD_STARTER_CATEGORIES.REAL_ESTATE]: 'Real estate',
  [DASHBOARD_STARTER_CATEGORIES.NONPROFIT]: 'Nonprofits',
  [DASHBOARD_STARTER_CATEGORIES.TRAVEL]: 'Travel',
  [DASHBOARD_STARTER_CATEGORIES.RECRUITING]: 'Hiring',
  [DASHBOARD_STARTER_CATEGORIES.COMMUNITY]: 'Community',
}

export const DASHBOARD_STARTER_STYLE_LABELS: Record<DashboardStarterStyle, string> = {
  [DASHBOARD_STARTER_STYLES.MINIMAL]: 'Minimal',
  [DASHBOARD_STARTER_STYLES.MODERN]: 'Modern',
  [DASHBOARD_STARTER_STYLES.BOLD]: 'Bold',
  [DASHBOARD_STARTER_STYLES.CLASSIC]: 'Classic',
  [DASHBOARD_STARTER_STYLES.DARK]: 'Dark',
  [DASHBOARD_STARTER_STYLES.SOFT]: 'Soft',
}

export const DASHBOARD_STARTER_ALL_CATEGORIES: string = 'All categories'

export const DASHBOARD_STARTER_CATEGORY_LABEL: string = 'Category'

export const DASHBOARD_STARTER_NAME_LABEL: string = 'Name'

export const DASHBOARD_STARTER_SEARCH_LABEL: string = 'Search ready-made templates'

export const DASHBOARD_STARTER_SEARCH_PLACEHOLDER: string = 'Search by name or purpose'

export const DASHBOARD_STARTER_LIST_LABEL: string = 'Ways to start'

export const DASHBOARD_STARTER_STYLE_LABEL: string = 'Look'

export const starterLookTitle = (name: string, look: string): string => `${name} in the ${look} look`

export const DASHBOARD_STARTER_CANCEL: string = 'Cancel'

export const DASHBOARD_STARTER_NO_MATCH_TITLE: string = 'No ready-made templates match'

export const DASHBOARD_STARTER_NO_MATCH_DETAIL: string = 'Try another word or category.'

export const DASHBOARD_STARTER_FAILED_TITLE: string = 'The gallery did not load'

export const DASHBOARD_STARTER_FAILED_DETAIL: string = 'Start blank, or try again.'

export const DASHBOARD_STARTER_NO_PREVIEW: string = 'No preview'

export const DASHBOARD_STARTER_NO_PREVIEW_CLASS: string = 'mb-8 self-center'

export const DASHBOARD_TEMPLATE_GALLERY_TITLE: string = 'New template'

export const DASHBOARD_TEMPLATE_GALLERY_DESCRIPTION: string = 'Start blank, or from a ready design.'

export const DASHBOARD_TEMPLATE_GALLERY_SUBMIT: string = 'Create template'

export const DASHBOARD_TEMPLATE_GALLERY_NAME: string = 'Order confirmation'

export const DASHBOARD_BROADCAST_GALLERY_NAME: string = 'December product update'

export const DASHBOARD_TEMPLATE_START_TITLE: string = 'Start this template'

export const DASHBOARD_TEMPLATE_START_DESCRIPTION: string =
  'Nothing is written yet. Pick a blank canvas or a ready design.'

export const DASHBOARD_TEMPLATE_START_LABEL: string = 'Ways to start'

export const DASHBOARD_TEMPLATE_START_SUBMITS: Record<DashboardStarterBlank, string> = {
  [DASHBOARD_STARTER_BLANKS.BLANK_BLOCKS]: 'Design with blocks',
  [DASHBOARD_STARTER_BLANKS.BLANK_HTML]: 'Write HTML',
}

export const DASHBOARD_TEMPLATE_START_SUBMIT: string = 'Use this design'

export const DASHBOARD_TEMPLATE_START_FAILED_TITLE: string = 'Design not loaded'

export const DASHBOARD_TEMPLATE_START_FAILED_DETAIL: string =
  'The ready design could not be read. Try again, or start blank.'

export const DASHBOARD_TEMPLATE_START_CLASS: string = 'bg-card flex h-full min-h-0 flex-col'

export const DASHBOARD_TEMPLATE_START_BODY_CLASS: string =
  'mx-auto flex min-h-0 w-full max-w-[60rem] flex-1 flex-col gap-4 px-5 pt-6 md:px-8'

export const DASHBOARD_TEMPLATE_START_FOOT_CLASS: string = 'shrink-0 border-t'

export const DASHBOARD_TEMPLATE_START_FOOT_ROW_CLASS: string =
  'mx-auto flex w-full max-w-[60rem] flex-wrap items-center justify-end gap-2 px-5 py-3 md:px-8'

export const DASHBOARD_TEMPLATE_HTML_START: string =
  '<p>Hello {{NAME}},</p>\n<p>Write your message here.</p>\n'

export const starterPreviewTitle = (name: string): string => `Preview of ${name}`

export const DASHBOARD_STARTER_HINTS: CommandMenuHint[] = [
  { id: 'move', keys: ['left', 'up', 'down', 'right'], label: 'Move' },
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
