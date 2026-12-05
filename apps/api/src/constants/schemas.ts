import type { AvatarPlaceholders, UiPrefsLimits } from '#api/types/interfaces/schemas'

export const UI_PREFS_LIMITS: UiPrefsLimits = {
  KEYS: 100,
  KEY: 120,
  STRING: 4000,
  LIST: 200,
  LIST_ITEM: 200,
}

export const AVATAR_PLACEHOLDERS: AvatarPlaceholders = {
  SKELETON: 'skeleton',
  GENERATED: 'generated',
}
