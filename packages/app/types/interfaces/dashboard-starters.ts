import type { DashboardCreateField } from '@/types/interfaces/dashboard-lists'
import type {
  DashboardApiStarter,
  DashboardStarterBlank,
  DashboardStarterWant,
} from '@/types/types/dashboard-starters'
import type { DashboardDesign } from '@repo/api/types/interfaces/dashboard-design'
import type { DashboardStarterStyle } from '@repo/api/types/types/dashboard-starters'
import type { Icon } from '@phosphor-icons/react'

export interface DashboardStarterBlanks {
  BLANK_BLOCKS: 'blank:blocks'
  BLANK_HTML: 'blank:html'
}

export interface DashboardStarterEntry {
  id: string
  name: string
  description: string
  icon: Icon | null
  starter: DashboardApiStarter | null
}

export interface DashboardStarterChoice {
  name: string
  blank: DashboardStarterBlank | null
  starter: string | null
  style: DashboardStarterStyle | null
  values: Record<string, string>
}

export interface DashboardStarterKey {
  id: string
  style: DashboardStarterStyle
}

export interface DashboardStarterStep {
  cards: number
  rows: number
}

export interface DashboardStarterCache {
  staleTime: number
  gcTime: number
}

export interface DashboardStarterGalleryOptions {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (choice: DashboardStarterChoice) => Promise<unknown>
  named?: boolean
  fields?: DashboardCreateField[]
}

export interface DashboardStarterGalleryState {
  name: string
  rename: (name: string) => void
  fields: DashboardCreateField[]
  valueOf: (field: DashboardCreateField) => string
  change: (field: DashboardCreateField, value: string) => void
  query: string
  search: (query: string) => void
  category: string
  filter: (category: string) => void
  narrowed: boolean
  entries: DashboardStarterEntry[]
  matched: number
  picked: string
  starter: DashboardApiStarter | null
  style: DashboardStarterStyle | null
  restyle: (style: DashboardStarterStyle) => void
  choose: (id: string) => void
  enterList: () => void
  list: HTMLDivElement | null
  listRef: (node: HTMLDivElement | null) => void
  pending: boolean
  failed: boolean
  retry: () => void
  busy: boolean
  canCreate: boolean
  create: () => Promise<void>
}

export interface DashboardStarterBrowserProps {
  gallery: DashboardStarterGalleryState
}

export interface DashboardTemplateStartProps {
  subject: string
  onBlocks: (design: DashboardDesign) => void
  onStarter: (starter: DashboardTemplateStarted) => void
  onWrite: () => void
}

export interface DashboardTemplateStarted {
  design: DashboardDesign
  subject: string
  defaults: Record<string, string>
}

export interface DashboardStarterGalleryProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  submitLabel: string
  namePlaceholder: string
  fields?: DashboardCreateField[]
  onCreate: (choice: DashboardStarterChoice) => Promise<unknown>
}

export interface DashboardStarterKeysOptions {
  list: HTMLElement | null
  ids: string[]
  picked: string
  optionId: (id: string) => string
  onPick: (id: string) => void
  onSubmit: () => void
}

export interface DashboardStarterCardsProps {
  entries: DashboardStarterEntry[]
  picked: string
  style: DashboardStarterStyle | null
  pending: boolean
  failed: boolean
  list: HTMLElement | null
  listRef: (node: HTMLDivElement | null) => void
  onPick: (id: string) => void
  onSubmit: () => void
  onRetry: () => void
}

export interface DashboardStarterCardProps {
  entry: DashboardStarterEntry
  optionId: string
  selected: boolean
  style: DashboardStarterStyle | null
  onPick: (id: string) => void
  want: DashboardStarterWant
}

export interface DashboardStarterStyleChoiceProps {
  starter: DashboardApiStarter
  value: DashboardStarterStyle
  disabled: boolean
  onValueChange: (style: DashboardStarterStyle) => void
}

export interface DashboardStarterLookProps {
  starter: DashboardApiStarter
  style: DashboardStarterStyle
  selected: boolean
  disabled: boolean
  onPick: (style: DashboardStarterStyle) => void
  want: DashboardStarterWant
}
