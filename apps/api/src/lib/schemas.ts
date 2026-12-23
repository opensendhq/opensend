import { UI_PREFS_LIMITS } from '#api/constants/schemas'
import type { UiPrefEntry } from '#api/types/interfaces/schemas'
import type { UiPrefs, UiPrefValue } from '#api/types/types/schemas'

const isText = (value: unknown, longest: number): value is string =>
  typeof value === 'string' && value.length <= longest

const isPrefValue = (value: unknown): value is UiPrefValue =>
  typeof value === 'boolean' ||
  Number.isFinite(value) ||
  isText(value, UI_PREFS_LIMITS.STRING) ||
  (Array.isArray(value) &&
    value.length <= UI_PREFS_LIMITS.LIST &&
    value.every((item) => isText(item, UI_PREFS_LIMITS.LIST_ITEM)))

const isPrefEntry = (entry: unknown): entry is UiPrefEntry =>
  typeof entry === 'object' &&
  entry !== null &&
  'value' in entry &&
  'updatedAt' in entry &&
  isPrefValue(entry.value) &&
  Number.isSafeInteger(entry.updatedAt) &&
  Number(entry.updatedAt) >= 0

export const uiPrefsOf = (stored: unknown): UiPrefs => {
  if (typeof stored !== 'object' || stored === null || Array.isArray(stored)) return {}
  const prefs: UiPrefs = {}
  for (const [key, entry] of Object.entries(stored)) {
    if (key === '' || key.length > UI_PREFS_LIMITS.KEY || !isPrefEntry(entry)) return {}
    prefs[key] = { value: entry.value, updatedAt: entry.updatedAt }
  }
  return prefs
}

export const mergeUiPrefs = (base: UiPrefs, incoming: UiPrefs): UiPrefs => {
  const next: UiPrefs = { ...base }
  for (const [key, entry] of Object.entries(incoming)) {
    const current = next[key]
    if (!current || entry.updatedAt > current.updatedAt) next[key] = entry
  }
  return next
}
