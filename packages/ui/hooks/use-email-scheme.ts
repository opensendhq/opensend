import { EMAIL_FRAME_SCHEMES } from '#ui/constants/mail'
import type { EmailFrameScheme } from '#ui/types/types/mail'
import { THEME_VALUES } from '#ui/constants/account'
import { useTheme } from 'next-themes'

export function useEmailScheme(): EmailFrameScheme {
  const { resolvedTheme } = useTheme()

  return resolvedTheme === THEME_VALUES.DARK ? EMAIL_FRAME_SCHEMES.DARK : EMAIL_FRAME_SCHEMES.LIGHT
}
