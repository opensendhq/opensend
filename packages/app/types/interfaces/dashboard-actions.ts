import type { DashboardScreen } from '@/types/types/dashboard'
import type { Icon } from '@phosphor-icons/react'

export interface DashboardAction {
  screen: DashboardScreen
  label: () => string
  icon: Icon
}
