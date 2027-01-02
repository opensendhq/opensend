import type { ToneIconProps } from '#ui/types/interfaces/tones'
import type {
  IconTileSize,
  IconTileTone,
  PropertyListVariant,
  TimelineTone,
} from '#ui/types/types/shell'
import type { Token } from '#ui/types/types/docs'
import type { Icon } from '@phosphor-icons/react'
import type { ComponentType, ReactNode, Ref } from 'react'

export interface ShellContextValue {
  collapsed: boolean
  setCollapsed: (collapsed: boolean) => void
  mobileOpen: boolean
  setMobileOpen: (open: boolean) => void
  transitions: boolean
  studio: boolean
  setStudio: (studio: boolean) => void
  framed: boolean
}

export interface AppShellProps {
  sidebar: ReactNode
  children: ReactNode
  defaultCollapsed?: boolean
  mobileLabel: string
  panel?: ReactNode
  panelOpen?: boolean
  onPanelOpenChange?: (open: boolean) => void
  panelLabel?: string
  panelWide?: boolean
  footer?: ReactNode
  skipLabel?: string
  className?: string
}

export interface ShellPanelInput {
  panel?: ReactNode
  open: boolean
  wide: boolean
}

export interface ShellBrandProps {
  logo: ReactNode
  mark: ReactNode
  href: string
  label: string
  actions?: ReactNode
}

export interface ShellMobileBarProps {
  children?: ReactNode
  menuLabel: string
  className?: string
}

export interface ShellStatusBarProps {
  children?: ReactNode
  actions?: ReactNode
  className?: string
}

export interface ShellSidebarProps {
  header?: ReactNode
  footer?: ReactNode
  children: ReactNode
  className?: string
}

export interface ShellNavItemData {
  id: string
  label: string
  icon: Icon
  href?: string
  current?: boolean
  count?: number
  badge?: string
  disabled?: boolean
}

export interface ShellNavGroupData {
  id: string
  label?: string
  items: ShellNavItemData[]
}

export interface ShellNavProps {
  groups: ShellNavGroupData[]
  activeId?: string | null
  onSelect?: (item: ShellNavItemData) => void
  'aria-label': string
}

export interface ShellNavItemProps {
  item: ShellNavItemData
  active: boolean
  indicatorId: string
  onSelect?: (item: ShellNavItemData) => void
}

export interface ShellMenuAction {
  id: string
  label: string
  icon: Icon
  href?: string
  destructive?: boolean
  current?: boolean
  external?: boolean
  mark?: ReactNode
  onSelect?: () => void
}

export interface ShellMenuGroup {
  id: string
  heading?: string
  actions: ShellMenuAction[]
}

export interface ShellMenuItemsProps {
  actions: ShellMenuAction[]
}

export interface ShellWorkspace {
  id: string
  name: string
  caption?: string
  imageUrl?: string | null
}

export interface ShellWorkspaceSwitcherProps {
  workspaces: ShellWorkspace[]
  currentId: string
  onSelect?: (workspace: ShellWorkspace) => void
  actions?: ShellMenuAction[]
  groups?: ShellMenuGroup[]
  heading: string
  'aria-label': string
}

export interface ShellUser {
  id: string
  name: string
  email: string
  imageUrl?: string | null
}

export interface ShellUserMenuProps {
  user: ShellUser
  actions: ShellMenuAction[]
  'aria-label': string
}

export interface ShellSearchButtonProps {
  label: string
  keys?: string | string[]
  onClick: () => void
}

export interface ShellMainProps {
  children: ReactNode
  className?: string
  ref?: Ref<HTMLElement>
}

export interface ShellTitleTags {
  PAGE: 'h1'
  PANEL: 'h3'
  FIGURE: 'div'
}

export interface ShellPageProps {
  title: ReactNode
  description?: ReactNode
  eyebrow?: ReactNode
  actions?: ReactNode
  tabs?: ReactNode
  toolbar?: ReactNode
  contentLabel?: string
  children: ReactNode
  className?: string
}

export interface BreadcrumbItem {
  id: string
  label: string
  href?: string
  icon?: ComponentType<ToneIconProps>
  plain?: boolean
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[]
  ancestors?: boolean
  'aria-label': string
  className?: string
}

export interface PropertyListItem {
  id: string
  label: string
  value?: ReactNode
  tokens?: Token[]
  copy?: string
  counted?: boolean
  mono?: boolean
  field?: boolean
  whole?: boolean
  action?: ReactNode
}

export interface PropertyListVariants {
  GRID: 'grid'
  ROWS: 'rows'
}

export interface PropertyListProps {
  items: PropertyListItem[]
  columns?: number
  variant?: PropertyListVariant
  className?: string
}

export interface PropertyRowProps {
  item: PropertyListItem
}

export interface PropertyValueProps {
  item: PropertyListItem
}

export interface StudioBack {
  href: string
  label: string
  hint: string
  keys?: string | string[]
}

export interface StudioProps {
  back: StudioBack
  title: ReactNode
  meta?: ReactNode
  actions?: ReactNode
  label: string
  children: ReactNode
  className?: string
  frameClassName?: string
}

export interface StudioTitleProps {
  value: string
  label: string
  maxLength?: number
  onRename?: (value: string) => void
}

export interface StudioFigure {
  id: string
  label: string
  value: ReactNode
  detail?: string
}

export interface StudioFiguresProps {
  figures: StudioFigure[]
  'aria-label': string
  className?: string
}

export interface StudioPaneProps {
  title?: ReactNode
  actions?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
}

export interface TimelineTones {
  NEUTRAL: 'neutral'
  SUCCESS: 'success'
  WARNING: 'warning'
  DANGER: 'danger'
  INFO: 'info'
}

export interface TimelineItem {
  id: string
  title: ReactNode
  time: string
  description?: ReactNode
  tone?: TimelineTone
}

export interface TimelineProps {
  items: TimelineItem[]
  className?: string
}

export interface IconTileSizes {
  SM: 'sm'
  MD: 'md'
  LG: 'lg'
}

export interface IconTileProps {
  icon?: ComponentType<ToneIconProps>
  brand?: string
  size?: IconTileSize
  tone?: IconTileTone
  className?: string
}

export interface UsageMeterProps {
  label: string
  used: number
  limit: number | null
  goesOn?: boolean
  caption?: ReactNode
  format?: (value: number) => string
  className?: string
}

export interface CommandMenuItem {
  id: string
  label: string
  hint?: string
  icon?: Icon
  keywords?: string[]
  href?: string
  keys?: string | string[]
  onSelect?: () => void
}

export interface CommandMenuHint {
  id: string
  keys: string | string[]
  label: string
}

export interface CommandMenuSection {
  key: string
  heading?: string
  items: CommandMenuItem[]
}

export interface CommandMenuProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  sections: CommandMenuSection[]
  onSelect?: (item: CommandMenuItem) => void
  title: string
  placeholder: string
  emptyLabel: string
  hints?: CommandMenuHint[]
}
