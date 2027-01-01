import { COLOR_THEME_PARAM, COLOR_THEMES } from '@repo/api/constants/settings'
import { DARK_CLASS } from '@repo/ui/constants/hooks'

export const addressWith = (address: string, name: string, value: string): string => {
  const url = new URL(address, window.location.origin)
  url.searchParams.set(name, value)
  return url.href
}

export const addressInTheme = (address: string): string =>
  document.documentElement.classList.contains(DARK_CLASS)
    ? addressWith(address, COLOR_THEME_PARAM, COLOR_THEMES.DARK)
    : address
