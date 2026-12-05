import { z } from 'zod'
import { UI_PREFS_LIMITS } from '#api/constants/schemas'
import type { UiPrefs } from '#api/types/types/schemas'

export const uiPrefValueSchema = z.union([
  z.boolean(),
  z.number().finite(),
  z.string().max(UI_PREFS_LIMITS.STRING),
  z.array(z.string().max(UI_PREFS_LIMITS.LIST_ITEM)).max(UI_PREFS_LIMITS.LIST),
])

const uiPrefEntrySchema = z.object({
  value: uiPrefValueSchema,
  updatedAt: z.number().int().nonnegative(),
})

export const uiPrefsRecordSchema = z.record(
  z.string().min(1).max(UI_PREFS_LIMITS.KEY),
  uiPrefEntrySchema,
)

export const mergeUiPrefs = (base: UiPrefs, incoming: UiPrefs): UiPrefs => {
  const next: UiPrefs = { ...base }
  for (const [key, entry] of Object.entries(incoming)) {
    const current = next[key]
    if (!current || entry.updatedAt > current.updatedAt) next[key] = entry
  }
  return next
}
