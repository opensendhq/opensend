import { useTheme } from 'next-themes'
import { useCallback } from 'react'
import type { Origin } from '#ui/types/types/hooks'
import { THEME_VALUES } from '#ui/constants/account'
import { wipe } from '#ui/lib/theme-transition'

export function useThemeTransition() {
  const { theme, systemTheme, resolvedTheme, setTheme } = useTheme()

  const changesPalette = useCallback(
    (next: string) => (next === THEME_VALUES.SYSTEM ? systemTheme : next) !== resolvedTheme,
    [systemTheme, resolvedTheme],
  )

  const switchTo = useCallback(
    (next: string, origin?: Origin) => {
      if (!changesPalette(next)) {
        setTheme(next)
        return
      }
      wipe(() => setTheme(next), origin)
    },
    [changesPalette, setTheme],
  )

  const toggle = useCallback(
    (event?: Origin) =>
      switchTo(
        resolvedTheme === THEME_VALUES.DARK ? THEME_VALUES.LIGHT : THEME_VALUES.DARK,
        event,
      ),
    [resolvedTheme, switchTo],
  )

  return { theme, resolvedTheme, toggle, switchTo }
}
