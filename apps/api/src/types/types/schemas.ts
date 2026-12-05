import type { AVATAR_PLACEHOLDERS } from '#api/constants/schemas'
import type { uiPrefsRecordSchema, uiPrefValueSchema } from '#api/lib/schemas'
import type { z } from 'zod'

export type UiPrefValue = z.infer<typeof uiPrefValueSchema>

export type UiPrefs = z.infer<typeof uiPrefsRecordSchema>

export type AvatarPlaceholder = (typeof AVATAR_PLACEHOLDERS)[keyof typeof AVATAR_PLACEHOLDERS]
