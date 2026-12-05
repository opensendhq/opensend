import { THEME_VALUES } from '#ui/constants/account'
import type { ThemeSwitchItem } from '#ui/types/interfaces/theme-switch'
import { m } from '@repo/messages/paraglide/messages'
import { Monitor, Moon, Sun } from '@phosphor-icons/react'

export const THEME_SWITCH_ITEMS = (): ThemeSwitchItem[] => [
  { value: THEME_VALUES.SYSTEM, label: m['app.account.themeAuto'](), icon: Monitor },
  { value: THEME_VALUES.LIGHT, label: m['app.account.themeLight'](), icon: Sun },
  { value: THEME_VALUES.DARK, label: m['app.account.themeDark'](), icon: Moon },
]

export const THEME_SWITCH_WIPE_DELAY_MS: number = 140

export const THEME_CHOICE_ATTRIBUTE: string = 'data-theme-choice'

export const THEME_ICON_ATTRIBUTE: string = 'data-theme-icon'
