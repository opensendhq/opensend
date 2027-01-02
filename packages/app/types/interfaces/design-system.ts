import type { DesignSystemGroupId, DesignSystemPageId } from '@/types/types/design-system'
import type { BadgeProps, InputProps, ProgressProps } from '@repo/ui/types/interfaces/ui'
import type {
  ButtonSize,
  ButtonVariant,
  SegmentedTabsSize,
  StatusTone,
} from '@repo/ui/types/types/ui'
import type { Icon, IconWeight } from '@phosphor-icons/react'
import type { ComponentType, ReactNode } from 'react'

export interface DesignSystemPageIds {
  COLORS: 'colors'
  TYPOGRAPHY: 'typography'
  SHAPE: 'shape'
  BUTTONS: 'buttons'
  BADGES: 'badges'
  INPUTS: 'inputs'
  PICKERS: 'pickers'
  SELECTION: 'selection'
  TABS: 'tabs'
  MENUS: 'menus'
  FILTERS: 'filters'
  DIALOGS: 'dialogs'
  FEEDBACK: 'feedback'
  DATA: 'data'
  CODE: 'code'
  MEDIA: 'media'
  TEXT: 'text'
  CHARTS: 'charts'
  LAYOUT: 'layout'
  SHELL: 'shell'
  DASHBOARD: 'dashboard'
  SITE: 'site'
  TONES: 'tones'
  BRAND: 'brand'
  FLOW: 'flow'
  EMAIL_EDITOR: 'email-editor'
  INVENTORY: 'inventory'
}

export interface DesignSystemGroupIds {
  FOUNDATIONS: 'foundations'
  FORMS: 'forms'
  OVERLAYS: 'overlays'
  CONTENT: 'content'
  STRUCTURE: 'structure'
  SITE: 'site'
  REFERENCE: 'reference'
}

export interface DesignSystemIconContext {
  weight: IconWeight
  size: string
}

export interface DesignSystemGroup {
  id: DesignSystemGroupId
  title: string
}

export interface DesignSystemBlock {
  id: string
  Component: ComponentType
}

export interface DesignSystemPageEntry {
  id: DesignSystemPageId
  group: DesignSystemGroupId
  title: string
  description: string
  icon: Icon
  blocks: DesignSystemBlock[]
}

export interface DesignSystemExampleProps {
  title: string
  uses?: string[]
  note?: string
  className?: string
  bodyClassName?: string
  children: ReactNode
}

export interface DesignSystemImportChipProps {
  file: string
}

export interface DesignSystemSidebarProps {
  activeId: string | null
  onSearch: () => void
}

export interface DesignSystemSwatch {
  name: string
  variable: string
  utility: string
}

export interface DesignSystemSwatchGroup {
  title: string
  note: string
  swatches: DesignSystemSwatch[]
}

export interface DesignSystemSwatchRowProps {
  group: DesignSystemSwatchGroup
}

export interface DesignSystemStatusColor {
  name: string
  usage: string
  surfaceClass: string
  dotClass: string
}

export interface DesignSystemTypeStyle {
  name: string
  spec: string
  className: string
  sample: string
}

export interface DesignSystemTypeRule {
  id: string
  title: string
  detail: string
}

export interface DesignSystemFontFamily {
  name: string
  role: string
  className: string
  sample: string
}

export interface DesignSystemRadius {
  name: string
  utility: string
  value: string
  className: string
}

export interface DesignSystemElevation {
  name: string
  utility: string
  usage: string
  className: string
}

export interface DesignSystemSpacingStep {
  utility: string
  pixels: number
  className: string
}

export interface DesignSystemButtonVariant {
  variant: ButtonVariant
  label: string
}

export interface DesignSystemButtonSize {
  size: ButtonSize
  label: string
}

export interface DesignSystemBadgeVariant {
  variant: NonNullable<BadgeProps['variant']>
  label: string
}

export interface DesignSystemKbdExample {
  keys: string | string[]
  label: string
}

export interface DesignSystemInputSize {
  size: NonNullable<InputProps['size']>
  label: string
}

export interface DesignSystemOption {
  value: string
  label: string
  description: string
}

export interface DesignSystemSegmentedSize {
  size: SegmentedTabsSize
  label: string
}

export interface DesignSystemNoticeExample {
  tone: StatusTone
  text: string
}

export interface DesignSystemFigure {
  id: string
  before: string
  after: string
}

export interface DesignSystemProgressExample {
  label: string
  value: number
  tone: NonNullable<ProgressProps['tone']>
}

export interface DesignSystemEmailRow {
  id: string
  to: string
  subject: string
  status: NonNullable<BadgeProps['variant']>
  statusLabel: string
  sent: string
  test?: boolean
  scheduled?: boolean
}

export interface DesignSystemPerson {
  id: string
  name: string
  role: string
}

export interface DesignSystemInventoryChipProps {
  file: string
  page?: string
}

export interface DesignSystemThumbPick {
  id: string
  name: string
  detail: string
  selected: boolean
  html?: string
}

export interface DesignSystemPlanCard {
  id: string
  name: string
  tag?: string
  price: string
  caption: string
  other: string
  lines: string[]
  action: string
  current: boolean
}
