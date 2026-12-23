import type { UiPrefValue } from '#api/types/types/schemas'

export interface AvatarPlaceholders {
  SKELETON: 'skeleton'
  GENERATED: 'generated'
}

export interface UiPrefsLimits {
  KEY: number
  STRING: number
  LIST: number
  LIST_ITEM: number
}

export interface UiPrefEntry {
  value: UiPrefValue
  updatedAt: number
}
