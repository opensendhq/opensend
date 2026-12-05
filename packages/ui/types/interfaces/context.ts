import type { ComponentProps } from 'react'
import type { DateFormat, TimeFormat, WeekStart } from '#ui/types/types/hooks'

export interface UiSettings {
  animations?: boolean
  timezone?: string
  timeFormat?: TimeFormat
  dateFormat?: DateFormat
  weekStart?: WeekStart
}

export interface SidebarProviderProps extends ComponentProps<'div'> {
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export interface SidebarStates {
  EXPANDED: 'expanded'
  COLLAPSED: 'collapsed'
}
