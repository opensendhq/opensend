import { Button } from '#ui/components/button'
import { Hint } from '#ui/components/hint'
import {
  THEME_CHOICE_ATTRIBUTE,
  THEME_ICON_ATTRIBUTE,
  THEME_SWITCH_ITEMS,
} from '#ui/constants/theme-switch'
import { useThemeTransition } from '#ui/hooks/use-theme-transition'
import type { ThemeSwitchProps } from '#ui/types/interfaces/theme-switch'
import { m } from '@repo/messages/paraglide/messages'
import { useTheme } from 'next-themes'
import { useEffect, useRef } from 'react'

export function ThemeSwitch({ className }: ThemeSwitchProps) {
  const { forcedTheme } = useTheme()
  const { theme, switchTo } = useThemeTransition()
  const trigger = useRef<HTMLButtonElement>(null)
  const items = THEME_SWITCH_ITEMS()
  const current = items.find((item) => item.value === theme) ?? items[0]

  useEffect(() => {
    if (theme) document.documentElement.setAttribute(THEME_CHOICE_ATTRIBUTE, theme)
  }, [theme])

  if (forcedTheme || !current) return null

  const next = items[(items.indexOf(current) + 1) % items.length] ?? current
  const title = m['app.appearancePage.themeTitle']()

  return (
    <Hint label={`${title}: ${current.label}`}>
      <Button
        ref={trigger}
        type="button"
        variant="quiet"
        size="iconCompact"
        aria-label={title}
        className={className}
        onClick={() => {
          const box = trigger.current?.getBoundingClientRect()
          switchTo(
            next.value,
            box
              ? { clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 }
              : undefined,
          )
        }}
      >
        {items.map((item) => (
          <item.icon key={item.value} {...{ [THEME_ICON_ATTRIBUTE]: item.value }} />
        ))}
      </Button>
    </Hint>
  )
}
