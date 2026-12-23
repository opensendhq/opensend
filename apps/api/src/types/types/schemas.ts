import type { AVATAR_PLACEHOLDERS } from '#api/constants/schemas'
import type { UiPrefEntry } from '#api/types/interfaces/schemas'

export type UiPrefValue = boolean | number | string | string[]

export type UiPrefs = Record<string, UiPrefEntry>

export type AvatarPlaceholder = (typeof AVATAR_PLACEHOLDERS)[keyof typeof AVATAR_PLACEHOLDERS]
