import type { ThemeSwitchValue } from '#ui/types/types/theme-switch'
import type { Icon } from '@phosphor-icons/react'

export interface ThemeSwitchItem {
  value: ThemeSwitchValue
  label: string
  icon: Icon
}

export interface ThemeSwitchProps {
  className?: string
}
