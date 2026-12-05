import { KEY_HINTS_ATTRIBUTE, KEY_HINTS_KEY, KEY_HINTS_OFF } from '#ui/constants/generals'
import { preferenceOff, storePreference } from '#ui/lib/stored-preference'

export const keyHintsStoredOff = (): boolean => preferenceOff(KEY_HINTS_KEY, KEY_HINTS_OFF)

export const storeKeyHints = (shown: boolean) =>
  storePreference(KEY_HINTS_KEY, KEY_HINTS_OFF, shown)

export const applyKeyHints = (shown: boolean) => {
  const root = document.documentElement
  if (shown) root.removeAttribute(KEY_HINTS_ATTRIBUTE)
  else root.setAttribute(KEY_HINTS_ATTRIBUTE, KEY_HINTS_OFF)
}
