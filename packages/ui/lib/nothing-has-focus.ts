import { FOCUS_FREE_SELECTOR } from '#ui/constants/focus'

export const nothingHasFocus = (): boolean =>
  !document.activeElement || document.activeElement.matches(FOCUS_FREE_SELECTOR)
